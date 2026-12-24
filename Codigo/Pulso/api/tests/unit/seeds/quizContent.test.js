const { PERGUNTAS, TEMAS } = require('../../../prisma/seeds/quizQuestions');
const { DICAS } = require('../../../prisma/seeds/financialTips');
const { MODELOS, renderizarModelo, gerarAlternativas } = require('../../../prisma/seeds/quizTemplates');

const TAGS = [
    'iniciante',
    'tem_divida',
    'usa_va_vr',
    'usa_vt',
    'tem_meta',
    'orcamento_estourado',
    'tem_orcamento',
    'viaja',
    'tem_grupo',
    'poupa',
    'sem_reserva',
];

const rngFixo = (sequencia = [0.1, 0.7, 0.3, 0.9, 0.5]) => {
    let i = 0;
    return () => sequencia[i++ % sequencia.length];
};

const PERFIL_COMPLETO = {
    tags: ['tem_meta'],
    elo: 'BRONZE',
    mesAnterior: '2026-11',
    diasMesAnterior: 30,
    receitas: 3200,
    despesas: 2450.5,
    categorias: [
        { nome: 'Alimentação', valor: 820.4 },
        { nome: 'Transporte', valor: 310 },
    ],
    beneficios: { VA: 400, VR: 550, VT: 220 },
    passagem: 4.8,
    recorrentes: 89.7,
    metas: [{ nome: 'Viagem para Bonito', alvo: 2500, atual: 800, falta: 1700, meses: 5 }],
    dividas: [{ nome: 'Maria', saldo: 120 }],
    orcamentosEstourados: [{ categoria: 'Lazer', limite: 100, gasto: 145 }],
    viagens: [{ destino: 'Bonito - MS', total: 3050, meses: 5 }],
    grupos: 1,
};

describe('banco curado do quiz (PULSO-TASK-260)', () => {
    it('tem ao menos 180 perguntas, 10 por tema, nos 12 temas', () => {
        expect(PERGUNTAS.length).toBeGreaterThanOrEqual(180);
        expect(Object.keys(TEMAS)).toHaveLength(12);
        for (const tema of Object.keys(TEMAS)) {
            expect(PERGUNTAS.filter((p) => p.tema === tema).length).toBeGreaterThanOrEqual(10);
        }
    });

    it('códigos únicos', () => {
        const codigos = PERGUNTAS.map((p) => p.codigo);
        expect(new Set(codigos).size).toBe(codigos.length);
    });

    it.each(PERGUNTAS.map((p) => [p.codigo, p]))('%s é válida', (_codigo, p) => {
        expect(TEMAS[p.tema]).toBeDefined();
        expect(p.alternativas).toHaveLength(4);
        expect(new Set(p.alternativas.map((a) => a.trim().toLowerCase())).size).toBe(4);
        expect(p.indiceCorreto).toBeGreaterThanOrEqual(0);
        expect(p.indiceCorreto).toBeLessThan(4);
        expect(p.explicacao.trim().length).toBeGreaterThan(20);
        expect(p.enunciado.length).toBeLessThanOrEqual(400);
        expect(p.explicacao.length).toBeLessThanOrEqual(600);
        expect([1, 2, 3]).toContain(p.dificuldade);
        expect(p.tags.every((t) => TAGS.includes(t))).toBe(true);
    });

    it('cada nível de dificuldade tem perguntas suficientes para um quiz', () => {
        expect(PERGUNTAS.filter((p) => p.dificuldade === 1).length).toBeGreaterThanOrEqual(50);
    });

    it('sem promessa de rentabilidade nem recomendação de produto nas respostas certas', () => {
        const certas = PERGUNTAS.map((p) => `${p.alternativas[p.indiceCorreto]} ${p.explicacao}`.toLowerCase());
        for (const texto of certas) {
            expect(texto).not.toMatch(/rendimento garantido|lucro garantido|invista no |compre ações d/);
        }
    });
});

describe('dicas do dia (PULSO-TASK-260)', () => {
    it('ao menos 90 dicas válidas e códigos únicos', () => {
        expect(DICAS.length).toBeGreaterThanOrEqual(90);
        expect(new Set(DICAS.map((d) => d.codigo)).size).toBe(DICAS.length);
        for (const d of DICAS) {
            expect(TEMAS[d.tema]).toBeDefined();
            expect(d.texto.length).toBeGreaterThan(20);
            expect(d.texto.length).toBeLessThanOrEqual(400);
            expect(d.tags.every((t) => TAGS.includes(t))).toBe(true);
        }
    });
});

describe('modelos com dados do usuário (PULSO-TASK-260)', () => {
    it('tem ao menos 25 modelos com códigos únicos e tema conhecido', () => {
        expect(MODELOS.length).toBeGreaterThanOrEqual(25);
        expect(new Set(MODELOS.map((m) => m.codigo)).size).toBe(MODELOS.length);
        expect(MODELOS.every((m) => TEMAS[m.tema])).toBe(true);
    });

    it.each(MODELOS.map((m) => [m.codigo, m]))('%s renderiza sem variável sobrando e com a certa entre 4 alternativas', (_c, m) => {
        const render = renderizarModelo(m, PERFIL_COMPLETO, rngFixo());
        expect(render).not.toBeNull();
        expect(render.enunciado).not.toMatch(/[{}]/);
        expect(render.explicacao).not.toMatch(/[{}]/);
        expect(render.alternativas).toHaveLength(4);
        expect(new Set(render.alternativas).size).toBe(4);
        expect(render.indiceCorreto).toBeGreaterThanOrEqual(0);
        expect(render.explicacao).toContain(render.alternativas[render.indiceCorreto]);
    });

    it('sem os dados necessários o modelo fica de fora', () => {
        const vazio = { tags: [], elo: 'BRONZE', mesAnterior: '2026-11', diasMesAnterior: 30, receitas: 0, despesas: 0, categorias: [], beneficios: {}, metas: [], dividas: [], orcamentosEstourados: [], viagens: [], recorrentes: 0 };
        expect(MODELOS.map((m) => renderizarModelo(m, vazio, rngFixo())).filter(Boolean)).toEqual([]);
    });

    it('exemplo do card: corte de 20% na maior categoria', () => {
        const modelo = MODELOS.find((m) => m.codigo === 'M_CORTE_20');
        const render = renderizarModelo(modelo, PERFIL_COMPLETO, rngFixo());
        expect(render.enunciado).toBe('Em novembro você gastou R$ 820,40 com Alimentação. Se cortar 20%, quanto economiza por mês?');
        expect(render.alternativas[render.indiceCorreto]).toBe('R$ 164,08');
    });

    it('gerarAlternativas: valores plausíveis, distintos e positivos', () => {
        for (const [resposta, formato, unidade] of [
            [3, 'moeda'],
            [164.08, 'moeda'],
            [1, 'inteiro', ['mês', 'meses']],
            [145, 'percentual'],
            [5, 'percentual'],
        ]) {
            const { alternativas, indiceCorreto } = gerarAlternativas(resposta, formato, rngFixo(), unidade);
            expect(new Set(alternativas).size).toBe(4);
            expect(indiceCorreto).toBeGreaterThanOrEqual(0);
            expect(alternativas.every((a) => !a.includes('-'))).toBe(true);
        }
        expect(gerarAlternativas(1, 'inteiro', rngFixo(), ['mês', 'meses']).alternativas).toContain('1 mês');
    });
});
