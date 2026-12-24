const { agregarContexto } = require('../../src/services/insights/insightContextService');

const HOJE = '2026-12-15';
const MES = '2026-12';

const CATEGORIAS = [
    { id: 'c-mor', nome: 'Moradia' },
    { id: 'c-ali', nome: 'Alimentação' },
    { id: 'c-laz', nome: 'Lazer' },
];

const tx = (dia, tipo, valor, descricao, categoriaId = null, recurso = 'DINHEIRO') => ({
    data: new Date(`${dia}T12:00:00.000Z`),
    tipo,
    valor,
    descricao,
    categoriaId,
    recurso,
});

const MESES_ANTERIORES = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

/** 5 meses fechados padrão + dezembro até o dia 15, com alta forte em Alimentação. */
const transacoesPadrao = () => {
    const lista = [];
    for (const mes of MESES_ANTERIORES) {
        lista.push(tx(`${mes}-05`, 'RECEITA', 5000, 'Salário'));
        lista.push(tx(`${mes}-10`, 'DESPESA', 1500, 'Aluguel', 'c-mor'));
        lista.push(tx(`${mes}-12`, 'DESPESA', 39.9, 'Netflix', 'c-laz'));
        for (const dia of ['03', '10', '17', '24']) lista.push(tx(`${mes}-${dia}`, 'DESPESA', 100, 'Mercado', 'c-ali'));
    }
    lista.push(tx(`${MES}-05`, 'RECEITA', 5000, 'Salário'));
    lista.push(tx(`${MES}-10`, 'DESPESA', 1500, 'Aluguel', 'c-mor'));
    lista.push(tx(`${MES}-12`, 'DESPESA', 39.9, 'Netflix', 'c-laz'));
    for (const dia of ['02', '07', '11']) lista.push(tx(`${MES}-${dia}`, 'DESPESA', 100, 'Mercado', 'c-ali'));
    lista.push(tx(`${MES}-08`, 'DESPESA', 450, 'Jantar de aniversário', 'c-ali'));
    lista.push(tx(`${MES}-03`, 'DESPESA', 12.5, 'Padaria', 'c-ali'));
    lista.push(tx(`${MES}-04`, 'DESPESA', 12.5, 'Padaria', 'c-ali'));
    return lista;
};

const META_VIAGEM = {
    id: 'meta-1',
    nome: 'Viagem',
    valorAlvo: '5000.00',
    valorAtual: '1000.00',
    percentual: '20.0',
    prazo: '2027-12-01T12:00:00.000Z',
    mesesRestantes: 11,
    valorMensalSugerido: '363.64',
    vencida: false,
    criadoEm: '2026-01-01T12:00:00.000Z',
};

const contextoPadrao = (sobrescrever = {}) =>
    agregarContexto({
        mes: MES,
        hoje: HOJE,
        transacoesPeriodo: transacoesPadrao(),
        transacoesSaldo: [
            { tipo: 'RECEITA', recurso: 'DINHEIRO', recursoDestino: null, valor: 30000 },
            { tipo: 'DESPESA', recurso: 'DINHEIRO', recursoDestino: null, valor: 12000 },
        ],
        categorias: CATEGORIAS,
        orcamento: [],
        metas: [],
        perfil: { modoUso: 'CLT', rendaMensalPlanejada: '5000', valorVa: '0', valorVr: '0' },
        ...sobrescrever,
    });

module.exports = { HOJE, MES, CATEGORIAS, tx, transacoesPadrao, contextoPadrao, META_VIAGEM };
