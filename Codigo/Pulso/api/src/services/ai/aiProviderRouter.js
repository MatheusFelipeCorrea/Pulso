const env = require('../../config/env');
const AppError = require('../../utils/appError');
const logger = require('../../utils/logger');
const { gerarComGemini } = require('./geminiClient');
const { gerarComOpenRouter } = require('./openRouterClient');
const { extrairJson } = require('./aiJson');
const { AiProviderError, redigir } = require('./aiProviderError');

/**
 * Roteador único de IA da Fase 4 (D-009, RNF-020), usado por Insights e Chatbot.
 * Ordem: pool de chaves Gemini em rodízio → OpenRouter. A chave do PDF (`GEMINI_API_KEY_PDF`)
 * fica de fora de propósito.
 */

const DESCANSO_429_MS = 60 * 1000;
const DESCANSO_CHAVE_INVALIDA_MS = 10 * 60 * 1000;
const TIMEOUT_PADRAO_MS = 20 * 1000;

const estado = {
    cursor: 0,
    descansoAte: new Map(),
    estatisticas: {
        gemini: { sucesso: 0, falha: 0 },
        openrouter: { sucesso: 0, falha: 0 },
    },
};

const chavesGemini = () =>
    String(env.GEMINI_API_KEYS ?? '')
        .split(',')
        .map((chave) => chave.trim())
        .filter(Boolean);

const todosOsSegredos = () => [...chavesGemini(), env.OPENROUTER_API_KEY].filter(Boolean);

const estaConfigurado = () => chavesGemini().length > 0 || Boolean(env.OPENROUTER_API_KEY);

const timeoutMs = () => {
    const valor = Number(env.AI_TIMEOUT_MS);
    return Number.isFinite(valor) && valor > 0 ? valor : TIMEOUT_PADRAO_MS;
};

/** Chaves do pool a partir do cursor, pulando as que estão descansando. Avança o cursor (rodízio). */
const chavesDisponiveis = (agora) => {
    const chaves = chavesGemini();
    if (!chaves.length) return [];
    const inicio = estado.cursor % chaves.length;
    estado.cursor = (inicio + 1) % chaves.length;
    const ordenadas = [...chaves.slice(inicio), ...chaves.slice(0, inicio)];
    return ordenadas.filter((chave) => (estado.descansoAte.get(chave) ?? 0) <= agora);
};

const montarTentativas = (agora, { comImagem = false } = {}) => {
    const tentativas = chavesDisponiveis(agora).map((chave, indice) => ({
        provedor: 'gemini',
        rotulo: `gemini#${indice + 1}`,
        chave,
        modelo: env.GEMINI_AI_MODEL,
        executar: (opcoes) => gerarComGemini(opcoes).then((texto) => ({ texto, modelo: opcoes.modelo })),
    }));
    // Só o Gemini lê imagem: com `imagem`, o OpenRouter (modelo gratuito) fica de fora.
    if (env.OPENROUTER_API_KEY && !comImagem) {
        tentativas.push({
            provedor: 'openrouter',
            rotulo: 'openrouter',
            chave: env.OPENROUTER_API_KEY,
            modelo: env.OPENROUTER_MODEL,
            executar: gerarComOpenRouter,
        });
    }
    return tentativas;
};

const chaveInvalida400 = (error) => error.status === 400 && /API_KEY_INVALID|API key not valid|API key expired/i.test(error.message ?? '');

const colocarEmDescanso = (tentativa, error) => {
    if (tentativa.provedor !== 'gemini') return;
    if (error.status === 429) {
        estado.descansoAte.set(tentativa.chave, Date.now() + DESCANSO_429_MS);
    } else if (error.status === 401 || error.status === 403 || chaveInvalida400(error)) {
        estado.descansoAte.set(tentativa.chave, Date.now() + DESCANSO_CHAVE_INVALIDA_MS);
    }
};

const executarComTimeout = async (tentativa, opcoes, limite = timeoutMs()) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), limite);
    try {
        return await tentativa.executar({
            ...opcoes,
            chave: tentativa.chave,
            modelo: tentativa.modelo,
            signal: controller.signal,
        });
    } catch (error) {
        const esgotado = controller.signal.aborted || error?.name === 'AbortError';
        if (error instanceof AiProviderError && !esgotado) throw error;
        const mensagem = esgotado ? 'tempo esgotado' : redigir(error?.message, todosOsSegredos());
        throw Object.assign(new AiProviderError(`${tentativa.rotulo}: ${mensagem}`, { provedor: tentativa.provedor, status: 0 }), {
            tempoEsgotado: esgotado,
        });
    } finally {
        clearTimeout(timer);
    }
};

const normalizarMensagens = (mensagens) =>
    (Array.isArray(mensagens) ? mensagens : [])
        .filter((mensagem) => typeof mensagem?.conteudo === 'string' && mensagem.conteudo.trim())
        .map((mensagem) => ({
            papel: mensagem.papel === 'assistant' ? 'assistant' : 'user',
            conteudo: mensagem.conteudo,
        }));

/**
 * Gera uma resposta passando pelas tentativas em ordem. Com `json`, uma resposta que não é JSON
 * conta como falha daquele provedor e passa para o próximo.
 * @returns {Promise<{ texto: string, dados: object|null, provedor: string, modelo: string }>}
 */
const gerar = async ({
    sistema = '',
    mensagens = [],
    json = true,
    temperatura = 0.3,
    maxTokens = 2048,
    finalidade = 'geral',
    imagem = null,
} = {}) => {
    if (imagem && chavesGemini().length === 0) {
        throw new AppError('Leitura de imagem indisponível: configure GEMINI_API_KEYS no servidor', 503);
    }
    if (!estaConfigurado()) {
        throw new AppError(
            'Assistente de IA indisponível: configure GEMINI_API_KEYS ou OPENROUTER_API_KEY no servidor',
            503
        );
    }

    const opcoes = { sistema, mensagens: normalizarMensagens(mensagens), json, temperatura, maxTokens, imagem };
    const tentativas = montarTentativas(Date.now(), { comImagem: Boolean(imagem) });
    const falhas = [];
    // DEV-1-23: orçamento total de duas tentativas cheias; timeout no Gemini pula as outras chaves.
    const prazo = Date.now() + timeoutMs() * 2;
    let pularGemini = false;

    for (const tentativa of tentativas) {
        if (pularGemini && tentativa.provedor === 'gemini') continue;
        const restante = prazo - Date.now();
        if (restante <= 0) {
            falhas.push('orçamento de tempo esgotado');
            break;
        }
        try {
            const resultado = await executarComTimeout(tentativa, opcoes, Math.min(timeoutMs(), restante));
            const texto = String(resultado.texto ?? '').trim();
            if (!texto) {
                throw new AiProviderError(`${tentativa.rotulo}: resposta vazia`, { provedor: tentativa.provedor });
            }
            const dados = json ? extrairJson(texto) : null;
            if (json && !dados) {
                throw new AiProviderError(`${tentativa.rotulo}: resposta sem JSON válido`, {
                    provedor: tentativa.provedor,
                });
            }
            estado.estatisticas[tentativa.provedor].sucesso += 1;
            logger.info(`🤖 IA (${finalidade}) respondida por ${tentativa.rotulo} [${resultado.modelo}]`);
            return { texto, dados, provedor: tentativa.provedor, modelo: resultado.modelo };
        } catch (error) {
            estado.estatisticas[tentativa.provedor].falha += 1;
            colocarEmDescanso(tentativa, error);
            if (error.tempoEsgotado && tentativa.provedor === 'gemini') pularGemini = true;
            falhas.push(redigir(error.message, todosOsSegredos()));
        }
    }

    logger.warn(`🤖 IA (${finalidade}) indisponível: ${falhas.join(' | ') || 'todas as chaves em descanso'}`);
    throw new AppError('IA temporariamente indisponível. Tente novamente em alguns minutos.', 503);
};

const obterEstatisticas = () => ({
    configurado: estaConfigurado(),
    chavesGemini: chavesGemini().length,
    openRouter: Boolean(env.OPENROUTER_API_KEY),
    uso: {
        gemini: { ...estado.estatisticas.gemini },
        openrouter: { ...estado.estatisticas.openrouter },
    },
});

/** Só para testes: zera cursor, descansos e contadores. */
const _reiniciar = () => {
    estado.cursor = 0;
    estado.descansoAte.clear();
    estado.estatisticas.gemini = { sucesso: 0, falha: 0 };
    estado.estatisticas.openrouter = { sucesso: 0, falha: 0 };
};

module.exports = { gerar, estaConfigurado, obterEstatisticas, _reiniciar };
