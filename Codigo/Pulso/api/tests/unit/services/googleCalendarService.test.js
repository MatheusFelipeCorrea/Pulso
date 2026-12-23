const mockOauthGet = jest.fn();
const mockOauth2Ctor = jest.fn(() => ({
    userinfo: { get: mockOauthGet },
}));

jest.mock('@googleapis/oauth2', () => ({
    oauth2_v2: { Oauth2: mockOauth2Ctor },
}));
jest.mock('../../../src/config/database', () => ({
    configuracaoUsuario: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        upsert: jest.fn(),
    },
    lembrete: { updateMany: jest.fn() },
    codigoUsoUnico: { create: jest.fn(), deleteMany: jest.fn() },
}));
jest.mock('../../../src/utils/googleOAuth', () => ({
    createOAuthClient: jest.fn(),
}));
jest.mock('../../../src/services/googleCalendarSyncService', () => ({
    garantirCalendarioPulso: jest.fn(),
    removerCalendarioPulso: jest.fn(),
}));

const { Prisma } = require('@prisma/client');
const prisma = require('../../../src/config/database');
const { createOAuthClient } = require('../../../src/utils/googleOAuth');
const googleCalendarSync = require('../../../src/services/googleCalendarSyncService');
const googleCalendarService = require('../../../src/services/googleCalendarService');

describe('googleCalendarService', () => {
    const clientMock = {
        setCredentials: jest.fn(),
        generateAuthUrl: jest.fn(() => 'https://google/auth'),
        getToken: jest.fn(),
        revokeToken: jest.fn(),
    };

    beforeEach(() => {
        jest.clearAllMocks();
        mockOauth2Ctor.mockImplementation(() => ({ userinfo: { get: mockOauthGet } }));
        clientMock.generateAuthUrl.mockReturnValue('https://google/auth');
        createOAuthClient.mockReturnValue(clientMock);
        // PULSO-TASK-232: simula a PK de `codigos_uso_unico` (segunda gravação => P2002)
        const chavesUsadas = new Set();
        prisma.codigoUsoUnico.create.mockImplementation(async ({ data }) => {
            if (chavesUsadas.has(data.chave)) {
                throw Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
            }
            chavesUsadas.add(data.chave);
            return data;
        });
        prisma.codigoUsoUnico.deleteMany.mockResolvedValue({ count: 0 });
    });

    it('retorna status desconectado quando não há vínculo', async () => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValue(null);

        const result = await googleCalendarService.obterStatus('u1');
        expect(result).toEqual({ conectado: false, email: null });
    });

    it('busca email da conta quando não salvo', async () => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({
            googleCalendarAtivo: true,
            tokensGoogle: { access_token: 'a' },
            googleCalendarEmail: null,
        });
        mockOauthGet.mockResolvedValue({ data: { email: 'u@google.dev' } });

        const result = await googleCalendarService.obterStatus('u1');
        expect(result).toEqual({ conectado: true, email: 'u@google.dev' });
        expect(prisma.configuracaoUsuario.update).toHaveBeenCalled();
    });

    const reqMock = {
        protocol: 'https',
        get: (k) => (k === 'host' ? 'pulso.dev' : null),
    };

    const gerarState = async (usuarioId = 'u1') => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ usuarioId });
        await googleCalendarService.obterUrlConexao(usuarioId, reqMock);
        return clientMock.generateAuthUrl.mock.calls.at(-1)[0].state;
    };

    it('gera url de conexão com state assinado (sem o id em claro)', async () => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({ usuarioId: 'u1' });

        const result = await googleCalendarService.obterUrlConexao('u1', reqMock);

        const { state } = clientMock.generateAuthUrl.mock.calls[0][0];
        expect(state).not.toBe('u1');
        expect(state).toMatch(/^[\w-]+\.[\w-]+$/);
        expect(result.url).toBe('https://google/auth');
    });

    describe('state do OAuth (SEC-01)', () => {
        it('aceita state válido e devolve o usuário que iniciou o fluxo', async () => {
            const state = await gerarState('u1');
            await expect(googleCalendarService.consumirStateOAuth(state)).resolves.toBe('u1');
        });

        it('rejeita state forjado com o id em claro', async () => {
            await expect(googleCalendarService.consumirStateOAuth('u-vitima')).rejects.toThrow(
                'Autorização do Google inválida ou expirada'
            );
        });

        it('rejeita state com payload adulterado', async () => {
            const state = await gerarState('u1');
            const [, assinatura] = state.split('.');
            const payloadForjado = Buffer.from(
                JSON.stringify({ u: 'u-vitima', n: 'abc', e: Date.now() + 60_000 })
            ).toString('base64url');

            await expect(
                googleCalendarService.consumirStateOAuth(`${payloadForjado}.${assinatura}`)
            ).rejects.toThrow('Autorização do Google inválida ou expirada');
        });

        it('rejeita state ausente', async () => {
            await expect(googleCalendarService.consumirStateOAuth(undefined)).rejects.toThrow();
        });

        it('rejeita state reutilizado', async () => {
            const state = await gerarState('u1');
            await googleCalendarService.consumirStateOAuth(state);

            await expect(googleCalendarService.consumirStateOAuth(state)).rejects.toThrow(
                'Autorização do Google inválida ou expirada'
            );
        });

        it('rejeita state já usado em outra instância (P2002 no banco) e não grava o nonce em claro', async () => {
            const state = await gerarState('u1');
            const { n: nonce } = JSON.parse(Buffer.from(state.split('.')[0], 'base64url').toString());
            prisma.codigoUsoUnico.create.mockRejectedValueOnce(
                Object.assign(new Error('Unique constraint failed'), { code: 'P2002' })
            );

            await expect(googleCalendarService.consumirStateOAuth(state)).rejects.toThrow(
                'Autorização do Google inválida ou expirada'
            );
            const { data } = prisma.codigoUsoUnico.create.mock.calls.at(-1)[0];
            expect(data.chave).toMatch(/^[a-f0-9]{64}$/);
            expect(data.chave).not.toContain(nonce);
            expect(data.tipo).toBe('google_calendar_state');
        });

        it('aceita o state quando o banco falha (fallback em memória) e ainda bloqueia o reuso', async () => {
            const state = await gerarState('u1');
            prisma.codigoUsoUnico.create.mockRejectedValue(new Error('Connection terminated'));

            await expect(googleCalendarService.consumirStateOAuth(state)).resolves.toBe('u1');
            await expect(googleCalendarService.consumirStateOAuth(state)).rejects.toThrow(
                'Autorização do Google inválida ou expirada'
            );
        });

        it('rejeita state expirado', async () => {
            const agora = Date.now();
            const spy = jest.spyOn(Date, 'now').mockReturnValue(agora);
            const state = await gerarState('u1');

            spy.mockReturnValue(agora + 11 * 60 * 1000);

            await expect(googleCalendarService.consumirStateOAuth(state)).rejects.toThrow(
                'Autorização do Google inválida ou expirada'
            );
        });
    });

    it('processa callback e persiste tokens', async () => {
        clientMock.getToken.mockResolvedValue({ tokens: { access_token: 'x' } });
        mockOauthGet.mockResolvedValue({ data: { email: 'u@google.dev' } });
        prisma.configuracaoUsuario.upsert.mockResolvedValue({});
        googleCalendarSync.garantirCalendarioPulso.mockResolvedValue('cal-1');

        const result = await googleCalendarService.processarCallback(
            'code-1',
            'u1',
            'https://pulso.dev/callback'
        );

        expect(prisma.configuracaoUsuario.upsert).toHaveBeenCalled();
        expect(googleCalendarSync.garantirCalendarioPulso).toHaveBeenCalledWith('u1');
        expect(result).toEqual({ sucesso: true });
    });

    it('desconecta limpando vínculo e lembretes', async () => {
        prisma.configuracaoUsuario.findUnique.mockResolvedValue({
            googleCalendarAtivo: true,
            tokensGoogle: { refresh_token: 'r1' },
        });
        prisma.lembrete.updateMany.mockResolvedValue({});
        prisma.configuracaoUsuario.update.mockResolvedValue({});
        googleCalendarSync.removerCalendarioPulso.mockResolvedValue(undefined);

        await googleCalendarService.desconectar('u1');

        expect(googleCalendarSync.removerCalendarioPulso).toHaveBeenCalledWith('u1');
        expect(prisma.lembrete.updateMany).toHaveBeenCalled();
        expect(clientMock.revokeToken).toHaveBeenCalledWith('r1');
        expect(prisma.configuracaoUsuario.update).toHaveBeenCalled();
    });

    describe('limpeza de tokens ao desconectar (SEC-10)', () => {
        it('zera tokensGoogle ao desconectar', async () => {
            prisma.configuracaoUsuario.findUnique.mockResolvedValue({
                googleCalendarAtivo: true,
                tokensGoogle: { refresh_token: 'r1' },
            });
            prisma.lembrete.updateMany.mockResolvedValue({});
            prisma.configuracaoUsuario.update.mockResolvedValue({});

            await googleCalendarService.desconectar('u1');

            expect(prisma.configuracaoUsuario.update).toHaveBeenCalledWith({
                where: { usuarioId: 'u1' },
                data: expect.objectContaining({
                    googleCalendarAtivo: false,
                    tokensGoogle: Prisma.DbNull,
                }),
            });
        });

        it('zera tokensGoogle mesmo se os tokens não puderem ser lidos para revogar', async () => {
            prisma.configuracaoUsuario.findUnique.mockResolvedValue({
                googleCalendarAtivo: true,
                tokensGoogle: { __enc: 1, iv: 'x', tag: 'y', data: 'corrompido' },
            });
            prisma.lembrete.updateMany.mockResolvedValue({});
            prisma.configuracaoUsuario.update.mockResolvedValue({});

            await googleCalendarService.desconectar('u1');

            expect(prisma.configuracaoUsuario.update).toHaveBeenCalledWith(
                expect.objectContaining({
                    data: expect.objectContaining({ tokensGoogle: Prisma.DbNull }),
                })
            );
        });

        it('limpa tokens que ficaram de desconexões antigas', async () => {
            prisma.configuracaoUsuario.findUnique.mockResolvedValue({
                googleCalendarAtivo: false,
                tokensGoogle: { refresh_token: 'antigo' },
            });
            prisma.configuracaoUsuario.update.mockResolvedValue({});

            await googleCalendarService.desconectar('u1');

            expect(googleCalendarSync.removerCalendarioPulso).not.toHaveBeenCalled();
            expect(prisma.configuracaoUsuario.update).toHaveBeenCalledWith({
                where: { usuarioId: 'u1' },
                data: { tokensGoogle: Prisma.DbNull },
            });
        });

        it('não faz nada sem integração nem tokens', async () => {
            prisma.configuracaoUsuario.findUnique.mockResolvedValue({
                googleCalendarAtivo: false,
                tokensGoogle: null,
            });

            await googleCalendarService.desconectar('u1');

            expect(prisma.configuracaoUsuario.update).not.toHaveBeenCalled();
        });
    });
});
