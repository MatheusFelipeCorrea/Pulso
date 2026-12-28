jest.mock('../../../../src/config/database', () => ({ aporteMeta: { findMany: jest.fn() } }));
jest.mock('../../../../src/services/ai/aiProviderRouter', () => ({ gerar: jest.fn() }));
jest.mock('../../../../src/services/insights/insightContextService', () => ({
    ...jest.requireActual('../../../../src/services/insights/insightContextService'),
    carregarDados: jest.fn(),
}));

const prisma = require('../../../../src/config/database');
const aiProviderRouter = require('../../../../src/services/ai/aiProviderRouter');
const { carregarDados } = require('../../../../src/services/insights/insightContextService');
const {
    gerarPainel,
    calcularPainelBase,
    textoUsaSoNumerosDoPainel,
    coletarNumeros,
} = require('../../../../src/services/insights/insightGenerationService');
const { HOJE, MES, CATEGORIAS, transacoesPadrao, META_VIAGEM } = require('../../../helpers/insightFixtures');

const dadosPadrao = (extra = {}) => ({
    mes: MES,
    hoje: HOJE,
    transacoesPeriodo: transacoesPadrao(),
    transacoesSaldo: [{ tipo: 'RECEITA', recurso: 'DINHEIRO', recursoDestino: null, valor: 30000 }],
    categorias: CATEGORIAS,
    orcamento: [],
    metas: [META_VIAGEM],
    perfil: { modoUso: 'CLT', rendaMensalPlanejada: '5000', valorVa: '0', valorVr: '0' },
    ...extra,
});

const respostaIa = (dados) => ({ texto: JSON.stringify(dados), dados, provedor: 'gemini', modelo: 'gemini-teste' });

describe('insightGenerationService', () => {
    beforeEach(() => {
        carregarDados.mockResolvedValue(dadosPadrao());
        prisma.aporteMeta.findMany.mockResolvedValue([{ metaId: 'meta-1', valor: 300, data: new Date() }]);
    });

    describe('calcularPainelBase', () => {
        it('monta os blocos determinísticos sem chamar a IA', async () => {
            const { painel } = await calcularPainelBase('usuario-1', MES, { hoje: HOJE });

            expect(aiProviderRouter.gerar).not.toHaveBeenCalled();
            expect(painel).toMatchObject({ semDados: false, mes: MES, mesAtual: true, versao: 3 });
            expect(painel.resumo.texto).toMatch(/despesas|maior peso|primeiro passo/i);
            expect(painel.resumo.texto).not.toMatch(/Você recebeu/);
            expect(painel.score.comentario).toBeTruthy();
            expect(painel.projecoes.cenarios).toHaveLength(3);
            expect(painel.previsao).toMatchObject({ diasRestantes: 16 });
            expect(painel.assinaturas.itens.length).toBeGreaterThan(0);
            expect(painel.anomalias.length).toBeGreaterThan(0);
            expect(painel.impactoMetas.metas[0]).toMatchObject({ nome: 'Viagem' });
            expect(painel.sugestoes.length).toBeLessThanOrEqual(6);
            expect(painel.sugestoes[0]).toMatchObject({ chave: expect.stringMatching(/^[A-Z]+:/), acao: expect.any(Object) });
            expect(painel.renda).toMatchObject({ fonte: 'receitas', referencia: 5000 });
            expect(painel.renda.gastoSobreRenda).toBeGreaterThan(0);
            expect(painel.estabelecimentos[0]).toMatchObject({ nome: 'Aluguel', total: 1500 });
            expect(painel.destinos[0]).toMatchObject({ recurso: 'DINHEIRO' });
            expect(painel.categorias[0].percentualDaRenda).toBeGreaterThan(0);
        });

        it('sem metas não consulta aportes', async () => {
            carregarDados.mockResolvedValue(dadosPadrao({ metas: [] }));
            await calcularPainelBase('usuario-1', MES, { hoje: HOJE });

            expect(prisma.aporteMeta.findMany).not.toHaveBeenCalled();
        });

        it('limita aportes ao mês, não repete dicas e usa chave estável', async () => {
            const { painel } = await calcularPainelBase('usuario-1', MES, { hoje: HOJE });
            expect(prisma.aporteMeta.findMany.mock.calls[0][0].where.data.lte).toBeInstanceOf(Date);
            const gerais = painel.sugestoes.filter((s) => s.tipo === 'GERAL');
            expect(gerais.map((s) => s.titulo)).not.toContain('Segure Alimentação');
            gerais.forEach((s) => expect(s.chave).toMatch(/^GERAL:regra-[a-z]/));
        });

        it('mês fechado sem movimento é vazio mesmo com histórico', async () => {
            const antigas = transacoesPadrao().filter((t) => !new Date(t.data).toISOString().startsWith(MES));
            carregarDados.mockResolvedValue(dadosPadrao({ transacoesPeriodo: antigas, hoje: '2027-01-10' }));
            const { painel } = await calcularPainelBase('usuario-1', MES, { hoje: '2027-01-10' });
            expect(painel.semDados).toBe(true);
        });

        it('sem movimento devolve painel vazio', async () => {
            carregarDados.mockResolvedValue(dadosPadrao({ transacoesPeriodo: [], metas: [] }));
            const { painel } = await calcularPainelBase('usuario-1', MES, { hoje: HOJE });

            expect(painel).toMatchObject({ semDados: true, mes: MES });
        });
    });

    describe('gerarPainel', () => {
        it('não chama a IA para mês sem dados', async () => {
            carregarDados.mockResolvedValue(dadosPadrao({ transacoesPeriodo: [], metas: [] }));
            const resultado = await gerarPainel('usuario-1', MES, { hoje: HOJE });

            expect(resultado).toMatchObject({ geradoPor: 'regras' });
            expect(resultado.painel.semDados).toBe(true);
            expect(aiProviderRouter.gerar).not.toHaveBeenCalled();
        });

        it('usa os textos da IA e manda só a visão sem ids', async () => {
            aiProviderRouter.gerar.mockResolvedValue(
                respostaIa({
                    resumo: 'Você recebeu R$ 5.000,00 e gastou R$ 2.314,90 até agora.',
                    scoreComentario: 'Sua saúde financeira está razoável.',
                    comentariosCategorias: { Alimentação: 'Alimentação subiu bastante.' },
                    sugestoes: { s1: { titulo: 'Limite para Alimentação', texto: 'Um limite de R$ 400,00 ajuda.' } },
                    dicas: [{ titulo: 'Dica extra', texto: 'Compare preços antes de comprar.' }],
                })
            );
            const resultado = await gerarPainel('usuario-1', MES, { hoje: HOJE });
            const painel = resultado.painel;
            const chamada = aiProviderRouter.gerar.mock.calls[0][0];

            expect(resultado).toMatchObject({ geradoPor: 'ia', provedor: 'gemini', modelo: 'gemini-teste' });
            expect(chamada).toMatchObject({ json: true, finalidade: 'insights' });
            expect(chamada.mensagens[0].conteudo).not.toMatch(/meta-1|usuario-1|c-mor|c-laz|c-ali/);
            expect(JSON.parse(chamada.mensagens[0].conteudo).sugestoesParaRedigir[0].chave).toBe('s1');
            expect(painel.resumo.texto).toBe('Você recebeu R$ 5.000,00 e gastou R$ 2.314,90 até agora.');
            expect(painel.score.comentario).toBe('Sua saúde financeira está razoável.');
            expect(painel.categorias.find((c) => c.nome === 'Alimentação').comentario).toBe('Alimentação subiu bastante.');
            expect(painel.sugestoes.find((s) => s.chave === 'ORCAMENTO:c-ali')).toMatchObject({ titulo: 'Limite para Alimentação' });
            expect(painel.sugestoes.find((s) => s.titulo === 'Dica extra')).toMatchObject({ tipo: 'GERAL', acao: null });
        });

        it('descarta texto da IA que cita valores inexistentes e mantém o de regras', async () => {
            aiProviderRouter.gerar.mockResolvedValue(
                respostaIa({ resumo: 'Você gastou R$ 99.999,99 este mês.', scoreComentario: 'Tudo certo por aqui.' })
            );
            const { painel, geradoPor } = await gerarPainel('usuario-1', MES, { hoje: HOJE });

            expect(geradoPor).toBe('ia');
            expect(painel.resumo.texto).not.toMatch(/99\.999/);
            expect(painel.resumo.texto).toMatch(/despesas|maior peso|primeiro passo/i);
            expect(painel.score.comentario).toBe('Tudo certo por aqui.');
        });

        it('ignora chaves inventadas, remove links e cai para regras se nada serviu', async () => {
            aiProviderRouter.gerar.mockResolvedValue(
                respostaIa({
                    resumo: 'Veja https://golpe.example/agora R$ 12.345,67',
                    sugestoes: { 'ORCAMENTO:inventada': { titulo: 'Fantasma', texto: 'Não existe.' } },
                })
            );
            const resultado = await gerarPainel('usuario-1', MES, { hoje: HOJE });

            expect(resultado.geradoPor).toBe('regras');
            expect(JSON.stringify(resultado.painel)).not.toMatch(/golpe|Fantasma/);
        });

        it('link sem valores é limpo mas o resto do texto é aproveitado', async () => {
            aiProviderRouter.gerar.mockResolvedValue(respostaIa({ resumo: 'Mês tranquilo https://x.example/y por enquanto.' }));
            const { painel } = await gerarPainel('usuario-1', MES, { hoje: HOJE });

            expect(painel.resumo.texto).toBe('Mês tranquilo por enquanto.');
        });

        it('cai para regras quando a IA falha ou responde fora do formato', async () => {
            aiProviderRouter.gerar.mockRejectedValueOnce(new Error('503'));
            expect((await gerarPainel('usuario-1', MES, { hoje: HOJE })).geradoPor).toBe('regras');

            aiProviderRouter.gerar.mockResolvedValueOnce(respostaIa({ resumo: 123 }));
            expect((await gerarPainel('usuario-1', MES, { hoje: HOJE })).geradoPor).toBe('regras');

            aiProviderRouter.gerar.mockResolvedValueOnce({ texto: 'nada', dados: null, provedor: 'x', modelo: 'y' });
            expect((await gerarPainel('usuario-1', MES, { hoje: HOJE })).geradoPor).toBe('regras');
        });

        it('usarIa=false nunca chama o roteador', async () => {
            const resultado = await gerarPainel('usuario-1', MES, { hoje: HOJE, usarIa: false });

            expect(resultado.geradoPor).toBe('regras');
            expect(aiProviderRouter.gerar).not.toHaveBeenCalled();
        });
    });

    describe('conferência de números', () => {
        it('aceita valores do painel com tolerância de arredondamento', () => {
            const permitidos = coletarNumeros({ a: 480, b: [12.5], c: { d: -300.4 } });

            expect(textoUsaSoNumerosDoPainel('Limite de R$ 480,00 e R$ 480', permitidos)).toBe(true);
            expect(textoUsaSoNumerosDoPainel('Sobrou R$ 12,50 e R$ 300', permitidos)).toBe(true);
            expect(textoUsaSoNumerosDoPainel('Sobrou R$ 1.000,00', permitidos)).toBe(false);
            expect(textoUsaSoNumerosDoPainel('Sem dinheiro citado', permitidos)).toBe(true);
        });

        it('confere formatos alternativos de valor (DEV-1-04)', () => {
            const permitidos = coletarNumeros({ a: 1500, b: 150 });
            expect(textoUsaSoNumerosDoPainel('Aluguel de R$ 1500', permitidos)).toBe(true);
            expect(textoUsaSoNumerosDoPainel('Saldo de R$ -150,00', permitidos)).toBe(true);
            expect(textoUsaSoNumerosDoPainel('R$ 1,5 mil', permitidos)).toBe(true);
            for (const texto of ['R$ **9999**', '9999 reais', 'R$ -500', 'R$ 2 mil', '**R$ 700**']) {
                expect(textoUsaSoNumerosDoPainel(texto, permitidos)).toBe(false);
            }
        });
    });
});
