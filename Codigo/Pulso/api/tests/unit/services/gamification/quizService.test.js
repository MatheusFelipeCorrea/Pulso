jest.mock('../../../../src/config/database', () => ({
    quizDiario: { findUnique: jest.fn(), create: jest.fn(), updateMany: jest.fn() },
    respostaQuiz: { findMany: jest.fn(), updateMany: jest.fn(), count: jest.fn() },
    perguntaQuiz: { findMany: jest.fn() },
    sequencia: { findUnique: jest.fn() },
}));
jest.mock('../../../../src/services/gamification/moduloService', () => ({ gamificacaoAtiva: jest.fn() }));
jest.mock('../../../../src/services/gamification/xpService', () => ({
    XP_POR_ACAO: { QUIZ_ACERTO: 5, QUIZ_CONCLUIDO: 20, QUIZ_PERFEITO: 15 },
    concederXp: jest.fn(),
}));
jest.mock('../../../../src/services/gamification/streakService', () => ({ registrarDiaAtivo: jest.fn() }));
jest.mock('../../../../src/services/gamification/perfilQuizService', () => ({ montarPerfil: jest.fn() }));
jest.mock('../../../../src/services/gamification/conteudoQuizService', () => ({ garantirConteudo: jest.fn() }));
jest.mock('../../../../src/services/gamification/eventosService', () => ({ aposEvento: jest.fn() }));
jest.mock('../../../../src/services/gamificationService', () => ({ processarAposTransacao: jest.fn() }));
jest.mock('../../../../src/services/gamification/diaSaoPaulo', () => ({
    ...jest.requireActual('../../../../src/services/gamification/diaSaoPaulo'),
    hojeSp: jest.fn(),
}));

const prisma = require('../../../../src/config/database');
const moduloService = require('../../../../src/services/gamification/moduloService');
const xpService = require('../../../../src/services/gamification/xpService');
const streakService = require('../../../../src/services/gamification/streakService');
const perfilQuizService = require('../../../../src/services/gamification/perfilQuizService');
const eventosService = require('../../../../src/services/gamification/eventosService');
const gamificationService = require('../../../../src/services/gamificationService');
const { hojeSp } = require('../../../../src/services/gamification/diaSaoPaulo');
const { PERGUNTAS } = require('../../../../prisma/seeds/quizQuestions');
const quizService = require('../../../../src/services/gamification/quizService');

const HOJE = '2026-12-24';
const BANCO = PERGUNTAS.map((p) => ({ ...p, id: `id_${p.codigo}` }));

const perfil = (extra = {}) => ({
    tags: ['tem_meta', 'usa_va_vr'],
    elo: 'BRONZE',
    mesAnterior: '2026-11',
    diasMesAnterior: 30,
    receitas: 3000,
    despesas: 2000,
    categorias: [{ nome: 'Alimentação', valor: 800 }],
    beneficios: { VA: 400, VR: 550, VT: 0 },
    passagem: 0,
    recorrentes: 0,
    metas: [{ nome: 'Viagem', alvo: 2000, atual: 500, falta: 1500, meses: 5 }],
    dividas: [],
    orcamentosEstourados: [],
    viagens: [],
    grupos: 0,
    ...extra,
});

const resposta = (ordem, extra = {}) => ({
    id: `r${ordem}`,
    ordem,
    tema: 'ORCAMENTO',
    perguntaId: `id_ORCAMENTO_0${ordem}`,
    snapshot: {
        codigo: `ORCAMENTO_0${ordem}`,
        enunciado: `Pergunta ${ordem}`,
        alternativas: ['A', 'B', 'C', 'D'],
        correta: 2,
        explicacao: `Explicação ${ordem}`,
    },
    escolha: null,
    correta: null,
    respondidaEm: null,
    ...extra,
});

const quiz = (extra = {}) => ({
    id: 'q1',
    usuarioId: 'u1',
    dia: new Date(`${HOJE}T00:00:00.000Z`),
    status: 'EM_ANDAMENTO',
    acertos: 0,
    respostas: [1, 2, 3, 4, 5, 6, 7].map((o) => resposta(o)),
    ...extra,
});

describe('quizService (PULSO-TASK-261)', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        hojeSp.mockReturnValue(HOJE);
        moduloService.gamificacaoAtiva.mockResolvedValue(true);
        perfilQuizService.montarPerfil.mockResolvedValue(perfil());
        prisma.perguntaQuiz.findMany.mockResolvedValue(BANCO);
        prisma.respostaQuiz.findMany.mockResolvedValue([]);
        prisma.respostaQuiz.updateMany.mockResolvedValue({ count: 1 });
        prisma.quizDiario.updateMany.mockResolvedValue({ count: 1 });
        prisma.sequencia.findUnique.mockResolvedValue({ xp: 195 });
        xpService.concederXp.mockImplementation(async (_u, { xp }) => ({ xp }));
        streakService.registrarDiaAtivo.mockResolvedValue({ antes: 2, depois: 3 });
    });

    describe('sorteio', () => {
        it('7 perguntas: até 2 modelos com dados do usuário e o resto do banco', async () => {
            const perguntas = await quizService.sortearPerguntas('u1', HOJE);

            expect(perguntas).toHaveLength(7);
            const modelos = perguntas.filter((p) => p.snapshot.tipo === 'MODELO');
            expect(modelos.length).toBeGreaterThan(0);
            expect(modelos.length).toBeLessThanOrEqual(2);
            expect(modelos.every((p) => p.perguntaId === null)).toBe(true);
            expect(new Set(perguntas.map((p) => p.snapshot.codigo)).size).toBe(7);
            for (const p of perguntas) {
                expect(p.snapshot.alternativas).toHaveLength(4);
                expect(p.snapshot.correta).toBeGreaterThanOrEqual(0);
            }
        });

        it('mesmo usuário e dia = mesmo quiz; outro usuário ou outro dia = outro quiz', async () => {
            const codigos = async (u, dia) => (await quizService.sortearPerguntas(u, dia)).map((p) => p.snapshot.codigo);
            const a = await codigos('u1', HOJE);
            expect(await codigos('u1', HOJE)).toEqual(a);
            expect(await codigos('u2', HOJE)).not.toEqual(a);
            expect(await codigos('u1', '2026-12-25')).not.toEqual(a);
        });

        it('perfis diferentes geram quizzes diferentes', async () => {
            const a = (await quizService.sortearPerguntas('u1', HOJE)).map((p) => p.snapshot.codigo);
            perfilQuizService.montarPerfil.mockResolvedValue(
                perfil({ tags: ['tem_divida', 'viaja'], metas: [], categorias: [], beneficios: {}, receitas: 0, despesas: 0 })
            );
            const b = (await quizService.sortearPerguntas('u1', HOJE)).map((p) => p.snapshot.codigo);
            expect(b).not.toEqual(a);
            expect(b.some((c) => c.startsWith('M_'))).toBe(false);
        });

        it('dificuldade pelo elo: Bronze só recebe nível 1', async () => {
            const perguntas = await quizService.sortearPerguntas('u1', HOJE);
            const porCodigo = new Map(BANCO.map((p) => [p.codigo, p]));
            const fixas = perguntas.filter((p) => p.snapshot.tipo === 'FIXA');
            expect(fixas.every((p) => porCodigo.get(p.snapshot.codigo).dificuldade === 1)).toBe(true);
        });

        it('prioriza as tags do perfil e limita as gerais a 2', async () => {
            const perguntas = await quizService.sortearPerguntas('u1', HOJE);
            const porCodigo = new Map(BANCO.map((p) => [p.codigo, p]));
            const fixas = perguntas.filter((p) => p.snapshot.tipo === 'FIXA').map((p) => porCodigo.get(p.snapshot.codigo));
            expect(fixas.filter((p) => p.tags.length === 0).length).toBeLessThanOrEqual(2);
            expect(fixas.filter((p) => p.tags.some((t) => ['tem_meta', 'usa_va_vr'].includes(t))).length).toBeGreaterThanOrEqual(3);
        });

        it('não repete pergunta dos últimos 30 dias nem modelo dos últimos 7', async () => {
            const primeira = await quizService.sortearPerguntas('u1', HOJE);
            prisma.respostaQuiz.findMany.mockResolvedValue(
                primeira.map((p) => ({ perguntaId: p.perguntaId, snapshot: p.snapshot, quiz: { dia: new Date('2026-12-20T00:00:00.000Z') } }))
            );

            const segunda = await quizService.sortearPerguntas('u1', HOJE);

            const antes = new Set(primeira.map((p) => p.snapshot.codigo));
            expect(segunda.some((p) => antes.has(p.snapshot.codigo))).toBe(false);
            expect(prisma.respostaQuiz.findMany.mock.calls.at(-1)[0].where.quiz.dia.gte).toEqual(new Date('2026-11-24T00:00:00.000Z'));
        });

        it('a alternativa certa segue a resposta depois do embaralhamento', async () => {
            const perguntas = await quizService.sortearPerguntas('u1', HOJE);
            const porCodigo = new Map(BANCO.map((p) => [p.codigo, p]));
            for (const p of perguntas.filter((x) => x.snapshot.tipo === 'FIXA')) {
                const original = porCodigo.get(p.snapshot.codigo);
                expect(p.snapshot.alternativas[p.snapshot.correta]).toBe(original.alternativas[original.indiceCorreto]);
            }
        });

        it('o provedor de IA está registrado e desligado', () => {
            expect(quizService.PROVEDORES.ia.ativo).toBe(false);
        });
    });

    describe('obterQuizDeHoje', () => {
        it('módulo desligado: 403 com mensagem amigável', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);
            await expect(quizService.obterQuizDeHoje('u1')).rejects.toMatchObject({
                statusCode: 403,
                message: expect.stringContaining('gamificação está desligada'),
            });
        });

        it('primeira chamada do dia cria o quiz; a resposta certa não aparece', async () => {
            prisma.quizDiario.findUnique.mockResolvedValue(null);
            prisma.quizDiario.create.mockImplementation(async ({ data }) => ({
                id: 'q1',
                dia: data.dia,
                status: 'PENDENTE',
                acertos: 0,
                respostas: data.respostas.create.map((r) => ({ ...r, id: `r${r.ordem}`, respondidaEm: null })),
            }));

            const dados = await quizService.obterQuizDeHoje('u1');

            expect(prisma.quizDiario.create.mock.calls[0][0].data.dia).toEqual(new Date(`${HOJE}T00:00:00.000Z`));
            expect(dados).toMatchObject({ dia: HOJE, status: 'PENDENTE', total: 7, respondidas: 0, proxima: 1 });
            for (const p of dados.perguntas) {
                expect(p).not.toHaveProperty('indiceCorreto');
                expect(p).not.toHaveProperty('explicacao');
                expect(JSON.stringify(p)).not.toContain('"correta"');
            }
        });

        it('retomar no meio mantém as respostas dadas', async () => {
            const existente = quiz();
            existente.respostas[0] = resposta(1, { escolha: 2, correta: true, respondidaEm: new Date() });
            existente.respostas[1] = resposta(2, { escolha: null, correta: false, respondidaEm: new Date() });
            prisma.quizDiario.findUnique.mockResolvedValue(existente);

            const dados = await quizService.obterQuizDeHoje('u1');

            expect(prisma.quizDiario.create).not.toHaveBeenCalled();
            expect(dados).toMatchObject({ respondidas: 2, acertos: 1, proxima: 3, xpGanho: 5 });
            expect(dados.perguntas[0]).toMatchObject({ respondida: true, escolha: 2, correta: true, indiceCorreto: 2, explicacao: 'Explicação 1' });
            expect(dados.perguntas[2]).not.toHaveProperty('indiceCorreto');
        });

        it('quiz concluído devolve o resultado do dia', async () => {
            prisma.quizDiario.findUnique.mockResolvedValue(
                quiz({
                    status: 'CONCLUIDO',
                    acertos: 5,
                    respostas: [1, 2, 3, 4, 5, 6, 7].map((o) =>
                        resposta(o, { escolha: o <= 5 ? 2 : 0, correta: o <= 5, respondidaEm: new Date() })
                    ),
                })
            );

            const dados = await quizService.obterQuizDeHoje('u1');

            expect(dados.resultado).toMatchObject({ acertos: 5, total: 7, perfeito: false, xpGanho: 45 });
            expect(dados.xpGanho).toBe(45);
        });

        it('duas abas abrindo ao mesmo tempo: o segundo create cai no unique e lê o existente', async () => {
            prisma.quizDiario.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce(quiz());
            prisma.quizDiario.create.mockRejectedValue(Object.assign(new Error('unique'), { code: 'P2002' }));

            await expect(quizService.obterQuizDeHoje('u1')).resolves.toMatchObject({ total: 7 });
        });

        it('virada de dia: amanhã busca e cria outro quiz', async () => {
            prisma.quizDiario.findUnique.mockResolvedValue(quiz());
            await quizService.obterQuizDeHoje('u1');
            hojeSp.mockReturnValue('2026-12-25');
            await quizService.obterQuizDeHoje('u1');

            expect(prisma.quizDiario.findUnique.mock.calls.map((c) => c[0].where.usuarioId_dia.dia)).toEqual([
                new Date('2026-12-24T00:00:00.000Z'),
                new Date('2026-12-25T00:00:00.000Z'),
            ]);
        });
    });

    describe('situacaoDeHoje', () => {
        it('sem quiz criado: pendente, sem criar nada', async () => {
            prisma.quizDiario.findUnique.mockResolvedValue(null);
            await expect(quizService.situacaoDeHoje('u1')).resolves.toEqual({
                status: 'PENDENTE',
                total: 7,
                respondidas: 0,
                acertos: 0,
                xpGanho: 0,
                xpMaximo: 70,
            });
            expect(prisma.quizDiario.create).not.toHaveBeenCalled();
        });

        it('em andamento: conta só as perguntas respondidas', async () => {
            prisma.quizDiario.findUnique.mockResolvedValue({
                status: 'EM_ANDAMENTO',
                respostas: [
                    { respondidaEm: new Date(), correta: true },
                    { respondidaEm: new Date(), correta: false },
                    { respondidaEm: null, correta: false },
                ],
            });
            await expect(quizService.situacaoDeHoje('u1')).resolves.toMatchObject({
                status: 'EM_ANDAMENTO',
                respondidas: 2,
                acertos: 1,
                xpGanho: 5,
            });
        });

        it('concluído: soma +20 de conclusão (e +15 se gabaritou)', async () => {
            const respostas = (acertos) =>
                Array.from({ length: 7 }, (_, i) => ({ respondidaEm: new Date(), correta: i < acertos }));
            prisma.quizDiario.findUnique.mockResolvedValue({ status: 'CONCLUIDO', respostas: respostas(5) });
            await expect(quizService.situacaoDeHoje('u1')).resolves.toMatchObject({ status: 'CONCLUIDO', acertos: 5, xpGanho: 45 });
            prisma.quizDiario.findUnique.mockResolvedValue({ status: 'CONCLUIDO', respostas: respostas(7) });
            await expect(quizService.situacaoDeHoje('u1')).resolves.toMatchObject({ acertos: 7, xpGanho: 70 });
        });
    });
    describe('responder', () => {
        beforeEach(() => {
            prisma.quizDiario.findUnique.mockResolvedValue(quiz({ status: 'PENDENTE' }));
            prisma.respostaQuiz.count.mockResolvedValue(1);
        });

        it('acerto: +5 XP, devolve a certa e a explicação e marca o quiz em andamento', async () => {
            await expect(quizService.responder('u1', { ordem: 1, escolha: 2 })).resolves.toEqual({
                ordem: 1,
                correta: true,
                indiceCorreto: 2,
                explicacao: 'Explicação 1',
                xpGanho: 5,
                concluido: false,
            });
            expect(xpService.concederXp).toHaveBeenCalledWith('u1', expect.objectContaining({ origem: 'QUIZ_ACERTO', referenciaId: 'q1:1' }));
            expect(prisma.quizDiario.updateMany).toHaveBeenCalledWith({
                where: { id: 'q1', status: 'PENDENTE' },
                data: { status: 'EM_ANDAMENTO' },
            });
        });

        it('erro e pulo não dão XP', async () => {
            await expect(quizService.responder('u1', { ordem: 1, escolha: 0 })).resolves.toMatchObject({ correta: false, xpGanho: 0 });
            await expect(quizService.responder('u1', { ordem: 2, escolha: null })).resolves.toMatchObject({ correta: false, indiceCorreto: 2 });
            expect(xpService.concederXp).not.toHaveBeenCalled();
            expect(prisma.respostaQuiz.updateMany).toHaveBeenLastCalledWith({
                where: { id: 'r2', respondidaEm: null },
                data: { escolha: null, correta: false, respondidaEm: expect.any(Date) },
            });
        });

        it('resposta repetida: 409', async () => {
            const q = quiz();
            q.respostas[0] = resposta(1, { respondidaEm: new Date(), escolha: 1, correta: false });
            prisma.quizDiario.findUnique.mockResolvedValue(q);
            await expect(quizService.responder('u1', { ordem: 1, escolha: 2 })).rejects.toMatchObject({ statusCode: 409 });
        });

        it('duas respostas simultâneas para a mesma pergunta: a segunda recebe 409', async () => {
            prisma.respostaQuiz.updateMany.mockResolvedValue({ count: 0 });
            await expect(quizService.responder('u1', { ordem: 1, escolha: 2 })).rejects.toMatchObject({ statusCode: 409 });
            expect(xpService.concederXp).not.toHaveBeenCalled();
        });

        it('sem quiz aberto hoje: 404', async () => {
            prisma.quizDiario.findUnique.mockResolvedValue(null);
            await expect(quizService.responder('u1', { ordem: 1, escolha: 2 })).rejects.toMatchObject({ statusCode: 404 });
        });

        it('módulo desligado: 403', async () => {
            moduloService.gamificacaoAtiva.mockResolvedValue(false);
            await expect(quizService.responder('u1', { ordem: 1, escolha: 2 })).rejects.toMatchObject({ statusCode: 403 });
        });

        it('7ª resposta conclui: +20 XP, dia ativo, conquistas e resultado com elo', async () => {
            prisma.respostaQuiz.count.mockImplementation(async ({ where }) => (where.correta ? 5 : 7));
            prisma.sequencia.findUnique.mockResolvedValue({ xp: 220 });

            const r = await quizService.responder('u1', { ordem: 7, escolha: 2 });

            expect(r.concluido).toBe(true);
            expect(prisma.quizDiario.updateMany).toHaveBeenCalledWith({
                where: { id: 'q1', status: { not: 'CONCLUIDO' } },
                data: { status: 'CONCLUIDO', acertos: 5, concluidoEm: expect.any(Date) },
            });
            const origens = xpService.concederXp.mock.calls.map(([, d]) => d.origem);
            expect(origens).toEqual(['QUIZ_ACERTO', 'QUIZ_CONCLUIDO']);
            expect(streakService.registrarDiaAtivo).toHaveBeenCalledWith('u1', 'QUIZ');
            expect(gamificationService.processarAposTransacao).toHaveBeenCalledWith('u1', 2, 3);
            expect(eventosService.aposEvento).toHaveBeenCalledWith('u1', 'QUIZ');
            expect(r.resultado).toMatchObject({
                acertos: 5,
                total: 7,
                perfeito: false,
                xpGanho: 45,
                elo: { tier: 'BRONZE', divisao: 'II' },
                eloAnterior: { tier: 'BRONZE', divisao: 'III' },
                subiuDeElo: true,
            });
        });

        it('7 de 7: bônus de quiz perfeito', async () => {
            prisma.respostaQuiz.count.mockResolvedValue(7);
            const r = await quizService.responder('u1', { ordem: 7, escolha: 2 });
            expect(xpService.concederXp.mock.calls.map(([, d]) => d.origem)).toEqual(['QUIZ_ACERTO', 'QUIZ_CONCLUIDO', 'QUIZ_PERFEITO']);
            expect(r.resultado).toMatchObject({ perfeito: true, xpGanho: 70 });
        });

        it('conclusão já registrada (corrida): não concede o bônus de novo', async () => {
            prisma.respostaQuiz.count.mockResolvedValue(7);
            prisma.quizDiario.updateMany.mockResolvedValue({ count: 0 });

            await quizService.responder('u1', { ordem: 7, escolha: 2 });

            expect(xpService.concederXp.mock.calls.map(([, d]) => d.origem)).toEqual(['QUIZ_ACERTO']);
            expect(streakService.registrarDiaAtivo).not.toHaveBeenCalled();
        });
    });
});
