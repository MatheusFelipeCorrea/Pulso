jest.mock('../../../../src/services/gamification/streakService', () => ({ registrarDiaAtivo: jest.fn() }));
jest.mock('../../../../src/services/gamification/xpService', () => ({
    XP_POR_ACAO: { TRANSACAO: 5, META_CONCLUIDA: 100 },
    concederXp: jest.fn(),
}));
jest.mock('../../../../src/services/gamificationService', () => ({ processarAposTransacao: jest.fn() }));
jest.mock('../../../../src/services/gamification/conquistasService', () => ({ avaliarEvento: jest.fn() }));
jest.mock('../../../../src/services/gamification/challengeService', () => ({ atualizarProgresso: jest.fn() }));
jest.mock('../../../../src/utils/logger', () => ({ error: jest.fn() }));

const streakService = require('../../../../src/services/gamification/streakService');
const xpService = require('../../../../src/services/gamification/xpService');
const gamificationService = require('../../../../src/services/gamificationService');
const conquistasService = require('../../../../src/services/gamification/conquistasService');
const challengeService = require('../../../../src/services/gamification/challengeService');
const logger = require('../../../../src/utils/logger');
const {
    aposTransacaoCriada,
    aposMetaConcluida,
    aposEvento,
} = require('../../../../src/services/gamification/eventosService');

describe('eventosService (PULSO-FEAT-103)', () => {
    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('transação criada: streak, +5 XP pela transação e conquistas', async () => {
        streakService.registrarDiaAtivo.mockResolvedValue({ antes: 6, depois: 7 });

        await aposTransacaoCriada('u1', 'tx-1');

        expect(streakService.registrarDiaAtivo).toHaveBeenCalledWith('u1', 'TRANSACAO');
        expect(xpService.concederXp).toHaveBeenCalledWith('u1', {
            origem: 'TRANSACAO',
            xp: 5,
            referenciaId: 'tx-1',
            descricao: 'Transação registrada',
        });
        expect(gamificationService.processarAposTransacao).toHaveBeenCalledWith('u1', 6, 7);
        expect(conquistasService.avaliarEvento).toHaveBeenCalledWith('u1', 'TRANSACAO');
    });

    it('módulo desligado: transação não gera XP, streak, conquista nem notificação', async () => {
        streakService.registrarDiaAtivo.mockResolvedValue(null);

        await aposTransacaoCriada('u1', 'tx-1');

        expect(xpService.concederXp).not.toHaveBeenCalled();
        expect(gamificationService.processarAposTransacao).not.toHaveBeenCalled();
        expect(conquistasService.avaliarEvento).not.toHaveBeenCalled();
    });

    it('falha na gamificação não derruba a criação da transação', async () => {
        streakService.registrarDiaAtivo.mockRejectedValue(new Error('banco fora'));

        await expect(aposTransacaoCriada('u1', 'tx-1')).resolves.toBeUndefined();
        expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('banco fora'));
    });

    it('meta concluída dá +100 XP referenciando a meta (uma vez por meta) e avalia as conquistas de Metas', async () => {
        await aposMetaConcluida('u1', { id: 'meta-1', nome: 'Viagem' });

        expect(xpService.concederXp).toHaveBeenCalledWith('u1', {
            origem: 'META_CONCLUIDA',
            xp: 100,
            referenciaId: 'meta-1',
            descricao: 'Meta concluída: Viagem',
        });
        expect(conquistasService.avaliarEvento).toHaveBeenCalledWith('u1', 'META');
    });

    describe('aposEvento (PULSO-TASK-258)', () => {
        it('repassa o evento ao avaliador de conquistas', async () => {
            await aposEvento('u1', 'DIVIDA');
            expect(conquistasService.avaliarEvento).toHaveBeenCalledWith('u1', 'DIVIDA');
        });

        it('atualiza o progresso do desafio mensal no mesmo evento', async () => {
            await aposEvento('u1', 'APORTE');
            expect(challengeService.atualizarProgresso).toHaveBeenCalledWith('u1', 'APORTE');
        });

        it('falha no desafio não impede as conquistas', async () => {
            challengeService.atualizarProgresso.mockRejectedValue(new Error('sem banco'));
            await aposEvento('u1', 'QUIZ');
            expect(conquistasService.avaliarEvento).toHaveBeenCalledWith('u1', 'QUIZ');
            expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('desafio falhou para u1: sem banco'));
        });

        it('falha no avaliador não derruba a operação de origem', async () => {
            conquistasService.avaliarEvento.mockRejectedValue(new Error('timeout'));

            await expect(aposEvento('u1', 'ORCAMENTO')).resolves.toBeUndefined();
            expect(logger.error).toHaveBeenCalledWith(expect.stringContaining('orcamento falhou para u1: timeout'));
        });
    });
});
