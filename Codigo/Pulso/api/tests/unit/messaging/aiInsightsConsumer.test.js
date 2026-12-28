jest.mock('../../../src/services/notificationService', () => ({ criarNotificacao: jest.fn() }));
jest.mock('../../../src/services/insights/insightPanelService', () => ({ gerarESalvar: jest.fn() }));
jest.mock('../../../src/services/insights/insightWeeklyService', () => ({
    enviarResumoSemanal: jest.fn(),
    jaEnviado: jest.fn(),
    enviarUmaVez: jest.fn(),
}));

const notificationService = require('../../../src/services/notificationService');
const { gerarESalvar } = require('../../../src/services/insights/insightPanelService');
const { enviarResumoSemanal, jaEnviado, enviarUmaVez } = require('../../../src/services/insights/insightWeeklyService');
const { handleAiInsightsEvent, nomeDoMes } = require('../../../src/messaging/consumers/aiInsightsConsumer');

const registro = (payload, geradoPor = 'ia') => ({ payload, geradoPor });

describe('aiInsightsConsumer', () => {
    beforeEach(() => {
        jaEnviado.mockResolvedValue(null);
        enviarUmaVez.mockImplementation(async (usuarioId, chave, enviar) => ((await jaEnviado(usuarioId, chave)) ? null : enviar()));
        notificationService.criarNotificacao.mockResolvedValue({ id: 'n1' });
    });

    it('formata o nome do mês', () => {
        expect(nomeDoMes('2026-11')).toBe('novembro de 2026');
        expect(nomeDoMes('2027-03')).toBe('março de 2027');
    });

    it('MENSAL gera o painel e avisa o usuário com link para o mês', async () => {
        gerarESalvar.mockResolvedValue(registro({ semDados: false, score: { score: 78, label: 'Bom' }, resumo: { texto: 'Mês tranquilo.' } }));
        await handleAiInsightsEvent({ usuarioId: 'u1', tipo: 'MENSAL', mes: '2026-11' });

        expect(gerarESalvar).toHaveBeenCalledWith('u1', '2026-11');
        expect(notificationService.criarNotificacao).toHaveBeenCalledWith(
            'u1',
            expect.objectContaining({
                tipo: 'INSIGHT_IA',
                titulo: 'Seus insights de novembro de 2026 estão prontos',
                mensagem: 'Score 78/100 (Bom). Mês tranquilo.',
                linkAcao: '/insights?mes=2026-11',
                metadados: { chave: 'mensal:2026-11', periodo: 'mensal', mesReferencia: '2026-11', geradoPor: 'ia' },
            })
        );
    });

    it('MENSAL não repete quando já foi avisado e não notifica mês sem dados', async () => {
        jaEnviado.mockResolvedValue({ id: 'x' });
        expect(await handleAiInsightsEvent({ usuarioId: 'u1', tipo: 'MENSAL', mes: '2026-11' })).toBeNull();
        expect(gerarESalvar).not.toHaveBeenCalled();

        jaEnviado.mockResolvedValue(null);
        gerarESalvar.mockResolvedValue(registro({ semDados: true }, 'regras'));
        expect(await handleAiInsightsEvent({ usuarioId: 'u1', tipo: 'MENSAL', mes: '2026-11' })).toBeNull();
        expect(notificationService.criarNotificacao).not.toHaveBeenCalled();
    });

    it('SEMANAL delega ao serviço semanal', async () => {
        enviarResumoSemanal.mockResolvedValue({ id: 's1' });
        await handleAiInsightsEvent({ usuarioId: 'u1', tipo: 'SEMANAL', hoje: '2026-12-21' });
        expect(enviarResumoSemanal).toHaveBeenCalledWith('u1', { hoje: '2026-12-21' });

        await handleAiInsightsEvent({ usuarioId: 'u1', tipo: 'SEMANAL' });
        expect(enviarResumoSemanal).toHaveBeenLastCalledWith('u1', {});
    });

    it('ignora eventos sem usuário ou de tipo desconhecido', async () => {
        expect(await handleAiInsightsEvent({})).toBeNull();
        expect(await handleAiInsightsEvent(undefined)).toBeNull();
        expect(await handleAiInsightsEvent({ usuarioId: 'u1', tipo: 'OUTRO' })).toBeNull();
        expect(await handleAiInsightsEvent({ usuarioId: 'u1', tipo: 'MENSAL' })).toBeNull();
    });
});
