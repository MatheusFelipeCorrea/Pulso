jest.mock('../../../src/config/database', () => ({
    codigoUsoUnico: {
        create: jest.fn(),
        deleteMany: jest.fn(),
    },
}));

const prisma = require('../../../src/config/database');
const logger = require('../../../src/utils/logger');
const codigoUsoUnicoService = require('../../../src/services/codigoUsoUnicoService');

const { TIPOS } = codigoUsoUnicoService;

const erroP2002 = () => Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });

/** Simula a PK da tabela: a segunda gravação da mesma chave viola a unicidade. */
const simularTabela = () => {
    const chaves = new Set();
    prisma.codigoUsoUnico.create.mockImplementation(async ({ data }) => {
        if (chaves.has(data.chave)) throw erroP2002();
        chaves.add(data.chave);
        return data;
    });
    return chaves;
};

describe('codigoUsoUnicoService (PULSO-TASK-232)', () => {
    const expiraEm = () => Date.now() + 60_000;

    beforeEach(() => {
        codigoUsoUnicoService._resetarEstado();
        prisma.codigoUsoUnico.deleteMany.mockResolvedValue({ count: 0 });
    });

    it('aceita o primeiro uso e grava só o hash SHA-256 do código', async () => {
        simularTabela();

        await expect(
            codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'codigo-secreto', expiraEm())
        ).resolves.toBe(true);

        const { data } = prisma.codigoUsoUnico.create.mock.calls[0][0];
        expect(data.chave).toMatch(/^[a-f0-9]{64}$/);
        expect(data.chave).toBe(codigoUsoUnicoService.hashCodigo(TIPOS.OAUTH_EXCHANGE, 'codigo-secreto'));
        expect(data.tipo).toBe(TIPOS.OAUTH_EXCHANGE);
        expect(data.expiraEm).toBeInstanceOf(Date);
        expect(JSON.stringify(prisma.codigoUsoUnico.create.mock.calls)).not.toContain('codigo-secreto');
    });

    it('rejeita a segunda tentativa quando o banco devolve P2002 (outra instância já usou)', async () => {
        prisma.codigoUsoUnico.create.mockRejectedValueOnce(erroP2002());

        await expect(
            codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'usado-em-outra-instancia', expiraEm())
        ).resolves.toBe(false);
        expect(logger.warn).not.toHaveBeenCalled();
    });

    it('rejeita reuso sequencial e concorrente do mesmo código', async () => {
        simularTabela();

        const resultados = await Promise.all([
            codigoUsoUnicoService.consumir(TIPOS.GOOGLE_CALENDAR_STATE, 'nonce-1', expiraEm()),
            codigoUsoUnicoService.consumir(TIPOS.GOOGLE_CALENDAR_STATE, 'nonce-1', expiraEm()),
        ]);
        expect(resultados.sort()).toEqual([false, true]);

        await expect(
            codigoUsoUnicoService.consumir(TIPOS.GOOGLE_CALENDAR_STATE, 'nonce-1', expiraEm())
        ).resolves.toBe(false);
    });

    it('separa os tipos: o mesmo valor em fluxos diferentes não colide', async () => {
        simularTabela();

        await expect(codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'x', expiraEm())).resolves.toBe(true);
        await expect(
            codigoUsoUnicoService.consumir(TIPOS.GOOGLE_CALENDAR_STATE, 'x', expiraEm())
        ).resolves.toBe(true);
    });

    it('com o banco fora do ar usa o controle em memória e loga aviso sem derrubar o fluxo', async () => {
        prisma.codigoUsoUnico.create.mockRejectedValue(new Error('Connection terminated'));

        await expect(
            codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'codigo-fallback', expiraEm())
        ).resolves.toBe(true);
        await expect(
            codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'codigo-fallback', expiraEm())
        ).resolves.toBe(false);

        expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('controle em memória'));
        expect(logger.warn.mock.calls.flat().join(' ')).not.toContain('codigo-fallback');
    });

    it('código usado durante a queda do banco continua rejeitado quando o banco volta', async () => {
        prisma.codigoUsoUnico.create.mockRejectedValueOnce(new Error('Connection terminated'));
        await codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'codigo-queda', expiraEm());

        simularTabela();
        await expect(
            codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'codigo-queda', expiraEm())
        ).resolves.toBe(false);
    });

    it('limpa expirados no banco no máximo uma vez por hora, sem bloquear', async () => {
        simularTabela();
        const agora = Date.now();
        const spy = jest.spyOn(Date, 'now').mockReturnValue(agora);

        await codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'a', agora + 60_000);
        await codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'b', agora + 60_000);
        await new Promise(setImmediate);

        expect(prisma.codigoUsoUnico.deleteMany).toHaveBeenCalledTimes(1);
        expect(prisma.codigoUsoUnico.deleteMany).toHaveBeenCalledWith({
            where: { expiraEm: { lt: new Date(agora) } },
        });

        spy.mockReturnValue(agora + codigoUsoUnicoService.LIMPEZA_INTERVALO_MS);
        await codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'c', agora + 2 * 60 * 60 * 1000);
        await new Promise(setImmediate);

        expect(prisma.codigoUsoUnico.deleteMany).toHaveBeenCalledTimes(2);
    });

    it('falha na limpeza só gera aviso', async () => {
        simularTabela();
        prisma.codigoUsoUnico.deleteMany.mockRejectedValue(new Error('timeout'));

        await expect(codigoUsoUnicoService.consumir(TIPOS.OAUTH_EXCHANGE, 'd', expiraEm())).resolves.toBe(true);
        await new Promise(setImmediate);

        expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('limpar códigos'));
    });
});
