jest.mock('../../../src/repositories/expenseSplitRepository', () => ({
    excluirQuitadasAntigas: jest.fn(),
    listarLembretesDeQuitadasAntigas: jest.fn(),
    limiteQuitadasAntigas: jest.fn(),
}));
jest.mock('../../../src/services/reminderService', () => ({ removerLembrete: jest.fn() }));
jest.mock('../../../src/utils/logger', () => ({ info: jest.fn(), warn: jest.fn() }));

const expenseSplitRepository = require('../../../src/repositories/expenseSplitRepository');
const reminderService = require('../../../src/services/reminderService');
const { runExpenseSplitCleanupJob } = require('../../../src/jobs/expenseSplitCleanupJob');

describe('expenseSplitCleanupJob', () => {
    const limite = new Date('2026-06-25T00:00:00.000Z');

    beforeEach(() => {
        jest.clearAllMocks();
        expenseSplitRepository.limiteQuitadasAntigas.mockReturnValue(limite);
        expenseSplitRepository.listarLembretesDeQuitadasAntigas.mockResolvedValue([]);
    });

    it('remove divisões quitadas antigas', async () => {
        expenseSplitRepository.excluirQuitadasAntigas.mockResolvedValue(3);
        await expect(runExpenseSplitCleanupJob()).resolves.toEqual({ removidas: 3, lembretesRemovidos: 0 });
        expect(expenseSplitRepository.excluirQuitadasAntigas).toHaveBeenCalledWith(180, limite);
    });

    it('remove os lembretes vinculados antes de excluir as divisões (PULSO-TASK-195)', async () => {
        expenseSplitRepository.listarLembretesDeQuitadasAntigas.mockResolvedValue([
            { id: 'l1', usuarioId: 'u1' },
            { id: 'l2', usuarioId: 'u2' },
        ]);
        expenseSplitRepository.excluirQuitadasAntigas.mockResolvedValue(2);

        await expect(runExpenseSplitCleanupJob()).resolves.toEqual({ removidas: 2, lembretesRemovidos: 2 });

        expect(expenseSplitRepository.listarLembretesDeQuitadasAntigas).toHaveBeenCalledWith(180, limite);
        expect(reminderService.removerLembrete).toHaveBeenCalledWith('u1', 'l1');
        expect(reminderService.removerLembrete).toHaveBeenCalledWith('u2', 'l2');
        expect(reminderService.removerLembrete.mock.invocationCallOrder[1]).toBeLessThan(
            expenseSplitRepository.excluirQuitadasAntigas.mock.invocationCallOrder[0]
        );
    });

    it('falha ao remover um lembrete não impede a limpeza', async () => {
        expenseSplitRepository.listarLembretesDeQuitadasAntigas.mockResolvedValue([{ id: 'l1', usuarioId: 'u1' }]);
        reminderService.removerLembrete.mockRejectedValueOnce(new Error('Google fora'));
        expenseSplitRepository.excluirQuitadasAntigas.mockResolvedValue(1);

        await expect(runExpenseSplitCleanupJob()).resolves.toEqual({ removidas: 1, lembretesRemovidos: 0 });
    });
});
