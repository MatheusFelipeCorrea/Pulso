jest.mock('../../../src/repositories/reminderRepository');
jest.mock('../../../src/services/googleCalendarSyncService', () => ({
    estaConectado: jest.fn(),
    sincronizarLembrete: jest.fn(),
    removerEventoLembrete: jest.fn(),
}));

const reminderRepository = require('../../../src/repositories/reminderRepository');
const googleCalendarSync = require('../../../src/services/googleCalendarSyncService');
const reminderService = require('../../../src/services/reminderService');

describe('reminderService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('lista lembretes do mês', async () => {
        reminderRepository.listarPorUsuario.mockResolvedValue([
            {
                id: 'l1',
                titulo: 'Conta',
                dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
                antecedencia: 'UM_DIA',
                categoria: 'OUTRO',
                valor: 100,
                sincronizado: false,
                googleEventId: null,
                repetirMensal: false,
                diaRecorrencia: null,
                pago: false,
                criadoEm: new Date('2026-01-01T12:00:00.000Z'),
                atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
            },
        ]);

        const result = await reminderService.listarLembretes('u1', { mes: '2026-01' });
        expect(result).toHaveLength(1);
        expect(result[0]).toEqual(expect.objectContaining({ id: 'l1', titulo: 'Conta' }));
    });

    it('cria lembrete sem sincronizar Google', async () => {
        reminderRepository.criar.mockResolvedValue({
            id: 'l1',
            titulo: 'Conta',
            dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
            antecedencia: 'UM_DIA',
            categoria: 'OUTRO',
            valor: null,
            sincronizado: false,
            googleEventId: null,
            repetirMensal: false,
            diaRecorrencia: null,
            pago: false,
            criadoEm: new Date('2026-01-01T12:00:00.000Z'),
            atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
        });

        const result = await reminderService.criarLembrete('u1', {
            titulo: ' Conta ',
            dataVencimento: '2026-01-12',
        });

        expect(googleCalendarSync.sincronizarLembrete).not.toHaveBeenCalled();
        expect(result.titulo).toBe('Conta');
    });

    it('preserva lembrete quando sync falha (RF-058b)', async () => {
        reminderRepository.criar.mockResolvedValue({
            id: 'l2',
            titulo: 'Conta',
            dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
            antecedencia: 'UM_DIA',
            categoria: 'OUTRO',
            valor: null,
            sincronizado: false,
            googleEventId: null,
            repetirMensal: false,
            diaRecorrencia: null,
            pago: false,
            criadoEm: new Date('2026-01-01T12:00:00.000Z'),
            atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
        });
        googleCalendarSync.estaConectado.mockResolvedValue(true);
        googleCalendarSync.sincronizarLembrete.mockRejectedValue(new Error('sync'));

        const result = await reminderService.criarLembrete('u1', {
            titulo: 'Conta',
            dataVencimento: '2026-01-12',
            sincronizarGoogle: true,
        });

        expect(result).toEqual(expect.objectContaining({ id: 'l2', sincronizado: false, googleEventId: null }));
        expect(reminderRepository.deletar).not.toHaveBeenCalled();
        expect(reminderRepository.atualizar).not.toHaveBeenCalled();
    });

    it('rejeita atualização para lembrete inexistente', async () => {
        reminderRepository.buscarPorId.mockResolvedValue(null);

        await expect(reminderService.atualizarLembrete('u1', 'l404', {})).rejects.toMatchObject({
            statusCode: 404,
        });
    });

    it('remove lembrete e evento google quando vinculado', async () => {
        reminderRepository.buscarPorId.mockResolvedValue({
            id: 'l3',
            googleEventId: 'evt-1',
        });
        reminderRepository.deletar.mockResolvedValue(undefined);

        await reminderService.removerLembrete('u1', 'l3');

        expect(googleCalendarSync.removerEventoLembrete).toHaveBeenCalledWith('u1', 'evt-1');
        expect(reminderRepository.deletar).toHaveBeenCalledWith('l3');
    });

    it('atualiza lembrete e remove sync ao desativar sincronização', async () => {
        reminderRepository.buscarPorId.mockResolvedValue({
            id: 'l4',
            titulo: 'Conta',
            dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
            sincronizado: true,
            googleEventId: 'evt-4',
            repetirMensal: false,
            diaRecorrencia: null,
        });
        reminderRepository.atualizar
            .mockResolvedValueOnce({
                id: 'l4',
                titulo: 'Conta Atualizada',
                dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
                sincronizado: true,
                googleEventId: 'evt-4',
            })
            .mockResolvedValueOnce({
                id: 'l4',
                titulo: 'Conta Atualizada',
                dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
                sincronizado: false,
                googleEventId: null,
                antecedencia: 'UM_DIA',
                categoria: 'OUTRO',
                valor: null,
                repetirMensal: false,
                diaRecorrencia: null,
                pago: false,
                criadoEm: new Date('2026-01-01T12:00:00.000Z'),
                atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
            });

        const result = await reminderService.atualizarLembrete('u1', 'l4', {
            titulo: 'Conta Atualizada',
            sincronizarGoogle: false,
        });

        expect(googleCalendarSync.removerEventoLembrete).toHaveBeenCalledWith('u1', 'evt-4');
        expect(result.googleEventId).toBe(null);
    });

    it('lista próximos vencimentos', async () => {
        reminderRepository.listarProximos.mockResolvedValue([
            {
                id: 'l5',
                titulo: 'Próximo',
                dataVencimento: new Date('2026-01-20T12:00:00.000Z'),
                antecedencia: 'UM_DIA',
                categoria: 'OUTRO',
                valor: null,
                sincronizado: false,
                googleEventId: null,
                repetirMensal: false,
                diaRecorrencia: null,
                pago: false,
                criadoEm: new Date('2026-01-01T12:00:00.000Z'),
                atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
            },
        ]);
        const result = await reminderService.listarProximosVencimentos('u1', 5);
        expect(reminderRepository.listarProximos).toHaveBeenCalledWith('u1', { limite: 5 });
        expect(result).toHaveLength(1);
    });

    it('marca lembrete como pago removendo evento google', async () => {
        reminderRepository.buscarPorId.mockResolvedValue({
            id: 'l6',
            googleEventId: 'evt-6',
        });
        reminderRepository.atualizar.mockResolvedValue({
            id: 'l6',
            titulo: 'Pago',
            dataVencimento: new Date('2026-01-20T12:00:00.000Z'),
            antecedencia: 'UM_DIA',
            categoria: 'OUTRO',
            valor: null,
            sincronizado: false,
            googleEventId: null,
            repetirMensal: false,
            diaRecorrencia: null,
            pago: true,
            criadoEm: new Date('2026-01-01T12:00:00.000Z'),
            atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
        });

        const result = await reminderService.marcarComoPago('u1', 'l6');
        expect(googleCalendarSync.removerEventoLembrete).toHaveBeenCalledWith('u1', 'evt-6');
        expect(result.pago).toBe(true);
    });

    it('preserva lembrete quando Google não está conectado (RF-058b)', async () => {
        reminderRepository.criar.mockResolvedValue({
            id: 'l7',
            titulo: 'Conta',
            dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
            antecedencia: 'UM_DIA',
            categoria: 'OUTRO',
            valor: null,
            sincronizado: false,
            googleEventId: null,
            repetirMensal: false,
            diaRecorrencia: null,
            pago: false,
            criadoEm: new Date('2026-01-01T12:00:00.000Z'),
            atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
        });
        googleCalendarSync.estaConectado.mockResolvedValue(false);

        const result = await reminderService.criarLembrete('u1', {
            titulo: 'Conta',
            dataVencimento: '2026-01-12',
            sincronizarGoogle: true,
        });

        expect(result).toEqual(expect.objectContaining({ id: 'l7', sincronizado: false, googleEventId: null }));
        expect(reminderRepository.deletar).not.toHaveBeenCalled();
        expect(googleCalendarSync.sincronizarLembrete).not.toHaveBeenCalled();
    });

    it('normaliza recorrência mensal com dia informado', async () => {
        reminderRepository.criar.mockResolvedValue({
            id: 'l8',
            titulo: 'Aluguel',
            dataVencimento: new Date('2026-01-05T12:00:00.000Z'),
            antecedencia: 'UM_DIA',
            categoria: 'OUTRO',
            valor: 1200,
            sincronizado: false,
            googleEventId: null,
            repetirMensal: true,
            diaRecorrencia: 15,
            pago: false,
            criadoEm: new Date('2026-01-01T12:00:00.000Z'),
            atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
        });

        await reminderService.criarLembrete('u1', {
            titulo: 'Aluguel',
            dataVencimento: '2026-01-05',
            repetirMensal: true,
            diaRecorrencia: 15,
        });

        expect(reminderRepository.criar).toHaveBeenCalledWith(
            expect.objectContaining({
                repetirMensal: true,
                diaRecorrencia: 15,
            })
        );
    });

    it('vincula participantes de divisão na mesma escrita que cria o lembrete (PULSO-TASK-196)', async () => {
        reminderRepository.criar.mockResolvedValue({
            id: 'l10',
            titulo: 'Cobrar João',
            dataVencimento: new Date('2026-01-05T12:00:00.000Z'),
            antecedencia: 'UM_DIA',
            categoria: 'OUTRO',
            valor: 50,
            sincronizado: false,
            googleEventId: null,
            pago: false,
            criadoEm: new Date('2026-01-01T12:00:00.000Z'),
            atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
        });

        await reminderService.criarLembrete(
            'u1',
            { titulo: 'Cobrar João', dataVencimento: '2026-01-05' },
            { divisaoParticipanteIds: ['p1', 'p2'] }
        );

        expect(reminderRepository.criar).toHaveBeenCalledTimes(1);
        expect(reminderRepository.criar).toHaveBeenCalledWith(
            expect.objectContaining({
                divisaoParticipantes: { connect: [{ id: 'p1' }, { id: 'p2' }] },
            })
        );
    });

    it('não envia vínculo de divisão quando não há participantes (PULSO-TASK-196)', async () => {
        reminderRepository.criar.mockResolvedValue({
            id: 'l11',
            titulo: 'Conta',
            dataVencimento: new Date('2026-01-05T12:00:00.000Z'),
            antecedencia: 'UM_DIA',
            categoria: 'OUTRO',
            valor: null,
            sincronizado: false,
            googleEventId: null,
            pago: false,
            criadoEm: new Date('2026-01-01T12:00:00.000Z'),
            atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
        });

        await reminderService.criarLembrete('u1', { titulo: 'Conta', dataVencimento: '2026-01-05' });

        expect(reminderRepository.criar.mock.calls[0][0]).not.toHaveProperty('divisaoParticipantes');
    });

    it('reverte sync parcial quando atualização com Google falha', async () => {
        reminderRepository.buscarPorId.mockResolvedValue({
            id: 'l9',
            titulo: 'Conta',
            dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
            sincronizado: true,
            googleEventId: 'evt-9',
            repetirMensal: false,
            diaRecorrencia: null,
        });
        reminderRepository.atualizar.mockResolvedValueOnce({
            id: 'l9',
            titulo: 'Conta Nova',
            dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
            sincronizado: false,
            googleEventId: 'evt-9',
        });
        googleCalendarSync.estaConectado.mockResolvedValue(true);
        googleCalendarSync.sincronizarLembrete.mockRejectedValue(new Error('sync fail'));

        await expect(
            reminderService.atualizarLembrete('u1', 'l9', { titulo: 'Conta Nova', sincronizarGoogle: true })
        ).rejects.toThrow('sync fail');

        expect(reminderRepository.atualizar).toHaveBeenCalledWith('l9', { sincronizado: false });
    });

    describe('filtro ?mes= no fuso do app (BUG-21)', () => {
        const tzOriginal = process.env.TZ;

        afterEach(() => {
            process.env.TZ = tzOriginal;
        });

        it.each(['UTC', 'America/Sao_Paulo'])('usa os limites do mês em SP com servidor em %s', async (tz) => {
            process.env.TZ = tz;
            reminderRepository.listarPorUsuario.mockResolvedValue([]);

            await reminderService.listarLembretes('u1', { mes: '2026-01' });

            expect(reminderRepository.listarPorUsuario).toHaveBeenCalledWith('u1', {
                inicio: new Date('2026-01-01T03:00:00.000Z'),
                fim: new Date('2026-02-01T02:59:59.999Z'),
            });
        });

        it('sem ?mes= não aplica limites', async () => {
            reminderRepository.listarPorUsuario.mockResolvedValue([]);

            await reminderService.listarLembretes('u1', {});

            expect(reminderRepository.listarPorUsuario).toHaveBeenCalledWith('u1', {
                inicio: undefined,
                fim: undefined,
            });
        });
    });

    describe('BUG-10', () => {
        const base = {
            id: 'l10',
            titulo: 'Conta',
            dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
            antecedencia: 'UM_DIA',
            categoria: 'OUTRO',
            valor: null,
            sincronizado: true,
            googleEventId: 'evt-10',
            repetirMensal: false,
            diaRecorrencia: null,
            pago: false,
            criadoEm: new Date('2026-01-01T12:00:00.000Z'),
            atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
        };

        it('cria lembrete repassando repetirCadaDias', async () => {
            reminderRepository.criar.mockResolvedValue({ ...base, repetirCadaDias: 3 });

            await reminderService.criarLembrete('u1', {
                titulo: 'Conta',
                dataVencimento: '2026-01-12',
                repetirCadaDias: 3,
            });

            expect(reminderRepository.criar).toHaveBeenCalledWith(
                expect.objectContaining({ repetirCadaDias: 3 })
            );
        });

        it('edição grava repetirCadaDias (inclusive null para desligar)', async () => {
            reminderRepository.buscarPorId.mockResolvedValue({ ...base, sincronizado: false, googleEventId: null });
            reminderRepository.atualizar.mockResolvedValue({ ...base, repetirCadaDias: null });

            await reminderService.atualizarLembrete('u1', 'l10', { repetirCadaDias: null });

            expect(reminderRepository.atualizar).toHaveBeenCalledWith(
                'l10',
                expect.objectContaining({ repetirCadaDias: null })
            );
        });

        it('edição com Google desconectado grava e responde sem erro, como a criação', async () => {
            reminderRepository.buscarPorId.mockResolvedValue(base);
            reminderRepository.atualizar
                .mockResolvedValueOnce({ ...base, titulo: 'Nova', sincronizado: false })
                .mockResolvedValueOnce({ ...base, titulo: 'Nova', sincronizado: false });
            googleCalendarSync.estaConectado.mockResolvedValue(false);

            const result = await reminderService.atualizarLembrete('u1', 'l10', {
                titulo: 'Nova',
                sincronizarGoogle: true,
            });

            expect(result).toEqual(expect.objectContaining({ titulo: 'Nova', sincronizado: false }));
            expect(reminderRepository.atualizar).toHaveBeenLastCalledWith('l10', { sincronizado: false });
            expect(googleCalendarSync.sincronizarLembrete).not.toHaveBeenCalled();
        });

        it('PATCH com pago: true remove o evento do Google e não re-sincroniza (RN-099)', async () => {
            reminderRepository.buscarPorId.mockResolvedValue(base);
            reminderRepository.atualizar
                .mockResolvedValueOnce({ ...base, pago: true })
                .mockResolvedValueOnce({ ...base, pago: true, googleEventId: null, sincronizado: false });

            const result = await reminderService.atualizarLembrete('u1', 'l10', {
                pago: true,
                sincronizarGoogle: true,
            });

            expect(googleCalendarSync.removerEventoLembrete).toHaveBeenCalledWith('u1', 'evt-10');
            expect(googleCalendarSync.sincronizarLembrete).not.toHaveBeenCalled();
            expect(reminderRepository.atualizar).toHaveBeenLastCalledWith('l10', {
                googleEventId: null,
                sincronizado: false,
            });
            expect(result).toEqual(expect.objectContaining({ pago: true, googleEventId: null }));
        });
    });

    describe('reativar lembrete pago re-sincroniza com o Google (PULSO-TASK-237)', () => {
        // Após pagar (RN-099) o lembrete fica sem evento e com `sincronizado: false`.
        const pago = {
            id: 'l11',
            titulo: 'Conta',
            dataVencimento: new Date('2026-01-12T12:00:00.000Z'),
            antecedencia: 'UM_DIA',
            categoria: 'OUTRO',
            valor: null,
            sincronizado: false,
            googleEventId: null,
            repetirMensal: false,
            diaRecorrencia: null,
            pago: true,
            criadoEm: new Date('2026-01-01T12:00:00.000Z'),
            atualizadoEm: new Date('2026-01-01T12:00:00.000Z'),
        };

        beforeEach(() => {
            reminderRepository.buscarPorId.mockResolvedValue(pago);
        });

        it('com Google conectado, volta para pendente e cria o evento de novo', async () => {
            reminderRepository.atualizar
                .mockResolvedValueOnce({ ...pago, pago: false })
                .mockResolvedValueOnce({ ...pago, pago: false, googleEventId: 'evt-novo', sincronizado: true });
            googleCalendarSync.estaConectado.mockResolvedValue(true);
            googleCalendarSync.sincronizarLembrete.mockResolvedValue({ googleEventId: 'evt-novo' });

            const result = await reminderService.atualizarLembrete('u1', 'l11', { pago: false });

            expect(reminderRepository.atualizar).toHaveBeenNthCalledWith(1, 'l11', { pago: false });
            expect(googleCalendarSync.sincronizarLembrete).toHaveBeenCalledWith(
                'u1',
                expect.objectContaining({ id: 'l11', pago: false })
            );
            expect(reminderRepository.atualizar).toHaveBeenLastCalledWith('l11', {
                googleEventId: 'evt-novo',
                sincronizado: true,
            });
            expect(result).toEqual(
                expect.objectContaining({ pago: false, sincronizado: true, googleEventId: 'evt-novo' })
            );
        });

        it('sem Google conectado, reativa sem erro e sem sincronizar', async () => {
            reminderRepository.atualizar
                .mockResolvedValueOnce({ ...pago, pago: false })
                .mockResolvedValueOnce({ ...pago, pago: false, sincronizado: false });
            googleCalendarSync.estaConectado.mockResolvedValue(false);

            const result = await reminderService.atualizarLembrete('u1', 'l11', { pago: false });

            expect(googleCalendarSync.sincronizarLembrete).not.toHaveBeenCalled();
            expect(result).toEqual(expect.objectContaining({ pago: false, sincronizado: false }));
        });

        it('falha do Google não derruba a reativação', async () => {
            reminderRepository.atualizar
                .mockResolvedValueOnce({ ...pago, pago: false })
                .mockResolvedValueOnce({ ...pago, pago: false, sincronizado: false });
            googleCalendarSync.estaConectado.mockResolvedValue(true);
            googleCalendarSync.sincronizarLembrete.mockRejectedValue(new Error('google fora'));

            const result = await reminderService.atualizarLembrete('u1', 'l11', { pago: false });

            expect(reminderRepository.atualizar).toHaveBeenLastCalledWith('l11', { sincronizado: false });
            expect(result).toEqual(expect.objectContaining({ pago: false, sincronizado: false }));
        });

        it('sincronizarGoogle: false explícito mantém o lembrete fora do Google', async () => {
            reminderRepository.atualizar
                .mockResolvedValueOnce({ ...pago, pago: false })
                .mockResolvedValueOnce({ ...pago, pago: false });

            await reminderService.atualizarLembrete('u1', 'l11', { pago: false, sincronizarGoogle: false });

            expect(googleCalendarSync.estaConectado).not.toHaveBeenCalled();
            expect(googleCalendarSync.sincronizarLembrete).not.toHaveBeenCalled();
        });

        it('pago: false em lembrete já pendente não força sincronização', async () => {
            reminderRepository.buscarPorId.mockResolvedValue({ ...pago, pago: false });
            reminderRepository.atualizar
                .mockResolvedValueOnce({ ...pago, pago: false })
                .mockResolvedValueOnce({ ...pago, pago: false });

            await reminderService.atualizarLembrete('u1', 'l11', { pago: false });

            expect(googleCalendarSync.sincronizarLembrete).not.toHaveBeenCalled();
        });
    });
});
