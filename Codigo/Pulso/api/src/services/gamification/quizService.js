const prisma = require('../../config/database');
const AppError = require('../../utils/appError');
const { MODELOS, renderizarModelo } = require('../../../prisma/seeds/quizTemplates');
const { TEMAS } = require('../../../prisma/seeds/quizQuestions');
const moduloService = require('./moduloService');
const xpService = require('./xpService');
const streakService = require('./streakService');
const perfilQuizService = require('./perfilQuizService');
const conteudoQuizService = require('./conteudoQuizService');
const eventosService = require('./eventosService');
const gamificationService = require('../gamificationService');
const { calcularElo, subiuDeElo } = require('./eloService');
const { hojeSp, diaParaDate } = require('./diaSaoPaulo');
const { addDays } = require('../../utils/dateTimezone');
const { criarRng } = require('./rng');

const TOTAL_PERGUNTAS = 7;
const MAX_MODELOS = 2;
const MAX_GERAIS = 2;
const DIAS_SEM_REPETIR = 30;
const DIAS_SEM_REPETIR_MODELO = 7;
const ACERTOS_PERFEITO = 7;

const DIFICULDADE_POR_ELO = { BRONZE: 1, PRATA: 1, OURO: 2, PLATINA: 2, DIAMANTE: 3, LENDARIO: 3 };

const MSG_DESLIGADO = 'A gamificação está desligada. Ative nas preferências para jogar o quiz do dia.';

const embaralhar = (lista, rng) => {
    const copia = [...lista];
    for (let i = copia.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
};

const snapshotDaPergunta = (pergunta, rng) => {
    const ordem = embaralhar(pergunta.alternativas.map((_, i) => i), rng);
    return {
        perguntaId: pergunta.id,
        tema: pergunta.tema,
        snapshot: {
            codigo: pergunta.codigo,
            tipo: 'FIXA',
            enunciado: pergunta.enunciado,
            alternativas: ordem.map((i) => pergunta.alternativas[i]),
            correta: ordem.indexOf(pergunta.indiceCorreto),
            explicacao: pergunta.explicacao,
        },
    };
};

/**
 * Fontes de perguntas do sorteio. `ia` fica registrada e desligada até a Fase 4
 * (aiProviderRouter); quando ligar, entra com a mesma assinatura.
 */
const PROVEDORES = {
    modelos: {
        ativo: true,
        sortear: ({ perfil, rng, quantidade, recentes }) => {
            const usados = new Set(recentes.modelos);
            const escolhidos = [];
            for (const modelo of embaralhar(MODELOS, rng)) {
                if (escolhidos.length >= quantidade) break;
                if (usados.has(modelo.codigo)) continue;
                const render = renderizarModelo(modelo, perfil, rng);
                if (!render) continue;
                escolhidos.push({
                    perguntaId: null,
                    tema: modelo.tema,
                    snapshot: {
                        codigo: modelo.codigo,
                        tipo: 'MODELO',
                        enunciado: render.enunciado,
                        alternativas: render.alternativas,
                        correta: render.indiceCorreto,
                        explicacao: render.explicacao,
                    },
                });
            }
            return escolhidos;
        },
    },
    banco: {
        ativo: true,
        sortear: ({ perfil, rng, quantidade, recentes, perguntas, maxGerais }) => {
            const usados = new Set(recentes.perguntas);
            const alvo = DIFICULDADE_POR_ELO[perfil.elo] ?? 1;
            const novas = perguntas.filter((p) => !usados.has(p.id));
            const pool = novas.filter((p) => p.dificuldade <= alvo);
            const base = pool.length >= quantidade ? pool : novas.length >= quantidade ? novas : perguntas;

            const tagsUsuario = new Set(perfil.tags);
            const embaralhadas = embaralhar(base, rng);
            const gerais = embaralhadas.filter((p) => p.tags.length === 0).slice(0, maxGerais);
            const porTag = embaralhadas.filter((p) => p.tags.some((t) => tagsUsuario.has(t)));

            const escolhidas = [...gerais];
            for (const p of [...porTag, ...embaralhadas]) {
                if (escolhidas.length >= quantidade) break;
                if (!escolhidas.includes(p)) escolhidas.push(p);
            }
            return escolhidas.map((p) => snapshotDaPergunta(p, rng));
        },
    },
    ia: {
        ativo: false,
        sortear: () => [],
    },
};

const carregarRecentes = async (usuarioId, dia) => {
    const desde = diaParaDate(addDays(dia, -DIAS_SEM_REPETIR).toISOString().slice(0, 10));
    const desdeModelo = addDays(dia, -DIAS_SEM_REPETIR_MODELO).toISOString().slice(0, 10);
    const respostas = await prisma.respostaQuiz.findMany({
        where: { quiz: { usuarioId, dia: { gte: desde } } },
        select: { perguntaId: true, snapshot: true, quiz: { select: { dia: true } } },
    });
    return {
        perguntas: respostas.filter((r) => r.perguntaId).map((r) => r.perguntaId),
        modelos: respostas
            .filter((r) => !r.perguntaId && r.quiz.dia.toISOString().slice(0, 10) >= desdeModelo)
            .map((r) => r.snapshot?.codigo),
    };
};

/** As 7 perguntas do dia: até 2 modelos, até 2 gerais e o resto pelas tags do perfil. */
const sortearPerguntas = async (usuarioId, dia) => {
    await conteudoQuizService.garantirConteudo();
    const [perfil, recentes, perguntas] = await Promise.all([
        perfilQuizService.montarPerfil(usuarioId, dia),
        carregarRecentes(usuarioId, dia),
        prisma.perguntaQuiz.findMany({ where: { ativa: true, tipo: 'FIXA' }, orderBy: { codigo: 'asc' } }),
    ]);
    const rng = criarRng(`${usuarioId}:${dia}`);

    const modelos = PROVEDORES.modelos.ativo
        ? PROVEDORES.modelos.sortear({ perfil, rng, quantidade: MAX_MODELOS, recentes })
        : [];
    const ia = PROVEDORES.ia.ativo ? PROVEDORES.ia.sortear({ perfil, rng, quantidade: 1, recentes }) : [];
    const banco = PROVEDORES.banco.sortear({
        perfil,
        rng,
        quantidade: TOTAL_PERGUNTAS - modelos.length - ia.length,
        recentes,
        perguntas,
        maxGerais: MAX_GERAIS,
    });

    return embaralhar([...modelos, ...ia, ...banco], rng).slice(0, TOTAL_PERGUNTAS);
};

const incluirRespostas = { respostas: { orderBy: { ordem: 'asc' } } };

const criarQuizDoDia = async (usuarioId, dia) => {
    const perguntas = await sortearPerguntas(usuarioId, dia);
    try {
        return await prisma.quizDiario.create({
            data: {
                usuarioId,
                dia: diaParaDate(dia),
                respostas: {
                    create: perguntas.map((p, i) => ({
                        ordem: i + 1,
                        perguntaId: p.perguntaId,
                        tema: p.tema,
                        snapshot: p.snapshot,
                    })),
                },
            },
            include: incluirRespostas,
        });
    } catch (error) {
        if (error?.code !== 'P2002') throw error;
        return prisma.quizDiario.findUnique({
            where: { usuarioId_dia: { usuarioId, dia: diaParaDate(dia) } },
            include: incluirRespostas,
        });
    }
};

const garantirModuloAtivo = async (usuarioId) => {
    if (!(await moduloService.gamificacaoAtiva(usuarioId))) throw new AppError(MSG_DESLIGADO, 403);
};

const xpDoQuiz = (acertos, concluido) =>
    acertos * xpService.XP_POR_ACAO.QUIZ_ACERTO +
    (concluido ? xpService.XP_POR_ACAO.QUIZ_CONCLUIDO : 0) +
    (concluido && acertos >= ACERTOS_PERFEITO ? xpService.XP_POR_ACAO.QUIZ_PERFEITO : 0);

/**
 * Situação do quiz de hoje para o resumo da tela, sem criar o quiz (quem cria é o GET /quiz/hoje):
 * PENDENTE (ainda não começou), EM_ANDAMENTO ou CONCLUIDO.
 */
const situacaoDeHoje = async (usuarioId) => {
    const quiz = await prisma.quizDiario.findUnique({
        where: { usuarioId_dia: { usuarioId, dia: diaParaDate(hojeSp()) } },
        select: { status: true, respostas: { select: { respondidaEm: true, correta: true } } },
    });
    const respondidas = quiz ? quiz.respostas.filter((r) => r.respondidaEm) : [];
    const acertos = respondidas.filter((r) => r.correta).length;
    const concluido = quiz?.status === 'CONCLUIDO';
    return {
        status: concluido ? 'CONCLUIDO' : respondidas.length ? 'EM_ANDAMENTO' : 'PENDENTE',
        total: TOTAL_PERGUNTAS,
        respondidas: respondidas.length,
        acertos,
        xpGanho: xpDoQuiz(acertos, concluido),
        xpMaximo: xpDoQuiz(TOTAL_PERGUNTAS, true),
    };
};

const resultadoDoQuiz = async (usuarioId, acertos) => {
    const sequencia = await prisma.sequencia.findUnique({ where: { usuarioId }, select: { xp: true } });
    const xpTotal = sequencia?.xp ?? 0;
    const xpGanho = xpDoQuiz(acertos, true);
    return {
        acertos,
        total: TOTAL_PERGUNTAS,
        perfeito: acertos >= ACERTOS_PERFEITO,
        xpGanho,
        elo: calcularElo(xpTotal),
        eloAnterior: calcularElo(Math.max(0, xpTotal - xpGanho)),
        subiuDeElo: subiuDeElo(Math.max(0, xpTotal - xpGanho), xpTotal),
    };
};

/** A resposta certa e a explicação só saem para as perguntas já respondidas. */
const serializar = (quiz) => {
    const respondidas = quiz.respostas.filter((r) => r.respondidaEm);
    const acertos = respondidas.filter((r) => r.correta).length;
    return {
        dia: quiz.dia.toISOString().slice(0, 10),
        status: quiz.status,
        total: TOTAL_PERGUNTAS,
        respondidas: respondidas.length,
        acertos,
        xpGanho: xpDoQuiz(acertos, quiz.status === 'CONCLUIDO'),
        proxima: quiz.respostas.find((r) => !r.respondidaEm)?.ordem ?? null,
        perguntas: quiz.respostas.map((r) => ({
            ordem: r.ordem,
            tema: r.tema,
            temaLabel: TEMAS[r.tema] ?? r.tema,
            enunciado: r.snapshot.enunciado,
            alternativas: r.snapshot.alternativas,
            respondida: Boolean(r.respondidaEm),
            ...(r.respondidaEm && {
                escolha: r.escolha,
                correta: r.correta,
                indiceCorreto: r.snapshot.correta,
                explicacao: r.snapshot.explicacao,
            }),
        })),
    };
};

/** Quiz do dia (São Paulo): criado na primeira chamada, depois sempre o mesmo. */
const obterQuizDeHoje = async (usuarioId) => {
    await garantirModuloAtivo(usuarioId);
    const dia = hojeSp();
    const existente = await prisma.quizDiario.findUnique({
        where: { usuarioId_dia: { usuarioId, dia: diaParaDate(dia) } },
        include: incluirRespostas,
    });
    const quiz = existente ?? (await criarQuizDoDia(usuarioId, dia));
    const dados = serializar(quiz);
    if (quiz.status === 'CONCLUIDO') dados.resultado = await resultadoDoQuiz(usuarioId, quiz.acertos);
    return dados;
};

const concluirQuiz = async (usuarioId, quiz) => {
    const acertos = await prisma.respostaQuiz.count({ where: { quizId: quiz.id, correta: true } });
    const { count } = await prisma.quizDiario.updateMany({
        where: { id: quiz.id, status: { not: 'CONCLUIDO' } },
        data: { status: 'CONCLUIDO', acertos, concluidoEm: new Date() },
    });
    if (!count) return resultadoDoQuiz(usuarioId, acertos);

    await xpService.concederXp(usuarioId, {
        origem: 'QUIZ_CONCLUIDO',
        xp: xpService.XP_POR_ACAO.QUIZ_CONCLUIDO,
        referenciaId: quiz.id,
        descricao: 'Quiz do dia concluído',
    });
    if (acertos >= ACERTOS_PERFEITO) {
        await xpService.concederXp(usuarioId, {
            origem: 'QUIZ_PERFEITO',
            xp: xpService.XP_POR_ACAO.QUIZ_PERFEITO,
            referenciaId: quiz.id,
            descricao: 'Quiz perfeito: 7 de 7',
        });
    }

    const streak = await streakService.registrarDiaAtivo(usuarioId, 'QUIZ');
    if (streak) await gamificationService.processarAposTransacao(usuarioId, streak.antes, streak.depois);
    await eventosService.aposEvento(usuarioId, 'QUIZ');

    return resultadoDoQuiz(usuarioId, acertos);
};

/**
 * Corrige pelo snapshot gravado no sorteio. `escolha` null = pulou (conta como errada).
 * Cada pergunta só pode ser respondida uma vez (409).
 */
const responder = async (usuarioId, { ordem, escolha }) => {
    await garantirModuloAtivo(usuarioId);
    const quiz = await prisma.quizDiario.findUnique({
        where: { usuarioId_dia: { usuarioId, dia: diaParaDate(hojeSp()) } },
        include: incluirRespostas,
    });
    if (!quiz) throw new AppError('Abra o quiz de hoje antes de responder.', 404);

    const resposta = quiz.respostas.find((r) => r.ordem === ordem);
    if (!resposta) throw new AppError('Pergunta não encontrada no quiz de hoje.', 404);
    if (resposta.respondidaEm) throw new AppError('Essa pergunta já foi respondida.', 409);

    const { correta: indiceCorreto, explicacao, alternativas } = resposta.snapshot;
    if (escolha !== null && (escolha < 0 || escolha >= alternativas.length)) {
        throw new AppError('Alternativa inválida.', 400);
    }
    const correta = escolha !== null && escolha === indiceCorreto;

    const { count } = await prisma.respostaQuiz.updateMany({
        where: { id: resposta.id, respondidaEm: null },
        data: { escolha, correta, respondidaEm: new Date() },
    });
    if (!count) throw new AppError('Essa pergunta já foi respondida.', 409);

    if (quiz.status === 'PENDENTE') {
        await prisma.quizDiario.updateMany({ where: { id: quiz.id, status: 'PENDENTE' }, data: { status: 'EM_ANDAMENTO' } });
    }

    let xpGanho = 0;
    if (correta) {
        const ganho = await xpService.concederXp(usuarioId, {
            origem: 'QUIZ_ACERTO',
            xp: xpService.XP_POR_ACAO.QUIZ_ACERTO,
            referenciaId: `${quiz.id}:${ordem}`,
            descricao: 'Acerto no quiz do dia',
        });
        xpGanho = ganho?.xp ?? 0;
    }

    const respondidas = await prisma.respostaQuiz.count({ where: { quizId: quiz.id, respondidaEm: { not: null } } });
    const concluido = respondidas >= quiz.respostas.length;

    return {
        ordem,
        correta,
        indiceCorreto,
        explicacao,
        xpGanho,
        concluido,
        ...(concluido && { resultado: await concluirQuiz(usuarioId, quiz) }),
    };
};

module.exports = {
    TOTAL_PERGUNTAS,
    PROVEDORES,
    criarRng,
    sortearPerguntas,
    obterQuizDeHoje,
    situacaoDeHoje,
    responder,
};
