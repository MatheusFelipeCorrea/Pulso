jest.mock('../../../src/config/database', () => ({}));
jest.mock('../../../src/repositories/transactionRepository');
jest.mock('../../../src/repositories/metaRepository');
jest.mock('../../../src/repositories/transportRepository');
jest.mock('../../../src/services/transactionService');
jest.mock('../../../src/services/budgetService');
jest.mock('../../../src/services/transportService');

const { calcularSaudeFinanceira } = require('../../../src/services/dashboardService');

const resumoMes = { receitas: { total: 1000 }, despesas: { total: 500 } };

const itemMetas = (resultado) => resultado.checklist.find((item) => item.id === 'metas');

describe('calcularSaudeFinanceira — metas (PRD-15)', () => {
    it('progresso médio de 25% não dá bônus nem marca o checklist como ok', () => {
        const resultado = calcularSaudeFinanceira({
            resumoMes,
            alertasOrcamento: [],
            metasAtivas: [{ progresso: 20 }, { progresso: 30 }],
        });

        expect(resultado.score).toBe(95);
        expect(itemMetas(resultado).ok).toBe(false);
    });

    it('progresso médio de 30% dá bônus e marca o checklist como ok', () => {
        const resultado = calcularSaudeFinanceira({
            resumoMes,
            alertasOrcamento: [],
            metasAtivas: [{ progresso: 30 }],
        });

        expect(resultado.score).toBe(100);
        expect(itemMetas(resultado).ok).toBe(true);
    });

    it('sem metas ativas o item fica ok, mas sem bônus', () => {
        const resultado = calcularSaudeFinanceira({
            resumoMes,
            alertasOrcamento: [],
            metasAtivas: [],
        });

        expect(resultado.score).toBe(95);
        expect(itemMetas(resultado).ok).toBe(true);
        expect(itemMetas(resultado).texto).toBe('Crie metas para acompanhar objetivos financeiros');
    });
});
