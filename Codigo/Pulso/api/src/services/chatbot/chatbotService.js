const { z } = require('zod');
const prisma = require('../../config/database');
const logger = require('../../utils/logger');
const aiProviderRouter = require('../ai/aiProviderRouter');
const { todayInTimezone } = require('../../utils/dateTimezone');
const { coletarNumeros, textoUsaSoNumerosDoPainel } = require('../insights/insightGenerationService');
const chatContextService = require('./chatContextService');
const chatConversationService = require('./chatConversationService');
const chatActionService = require('./chatActionService');
const quickAddService = require('./quickAddService');
const educationService = require('./educationService');
const receiptService = require('./receiptService');
const { atalhosDoPerfil } = require('./chatShortcutService');
const { interpretarLancamentos, interpretarSimulacao, normalizar, lerValor } = require('./quickAddParser');
const { simularCompra, textoDaSimulacao, validarCompra, baseDoContexto } = require('./purchaseSimulationService');
const { RECUSA_FIXA, montarSistema, pareceInjecao, limparTextoIa } = require('./chatPrompt');
const { mapMensagem, mapConversa } = require('./chatMessageMapper');

/**
 * Orquestra uma mensagem do chat (PULSO-FEAT-108/109/110/113/114). O que a IA devolve é uma PROPOSTA
 * tipada e validada: números, vereditos, buscas de meta/dívida e gravações são sempre do servidor,
 * e qualquer escrita só acontece depois da confirmação do usuário (RN-180, RN-181, RN-183, RN-185).
 */

const MENSAGENS_NO_HISTORICO = 10;
const MSG_AJUDA_LIMITADA =
    'Estou em modo limitado agora (a IA está fora do ar), mas ainda consigo ajudar com: saldo, gastos do mês, maior categoria, orçamento, metas, dívidas, simular uma compra e lançar gastos, como "gastei 45 no almoço".';
const MSG_NUMEROS_INSEGUROS =
    'Não consegui confirmar esses valores com segurança. Pode perguntar de outro jeito, por exemplo "qual meu saldo?" ou "quanto gastei este mês?"';

const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const textoCurto = z.string().trim().max(1500);
const opcional = (schema) => schema.nullish().catch(null);
// DEV-1-14: campo ausente vira pergunta do servidor; "1.200" é lido como 1200.
const numero = z
    .unknown()
    .optional()
    .transform((valor) => {
        if (typeof valor === 'number') return Number.isFinite(valor) ? valor : null;
        if (typeof valor !== 'string') return null;
        const limpo = valor.replace(/r\$|%/gi, '').trim();
        return limpo ? lerValor(limpo) : null;
    });
const campoTexto = z
    .unknown()
    .optional()
    .transform((valor) => (typeof valor === 'string' ? valor : null));
const respostaIaSchema = z.object({
    tipo: z.enum(['resposta', 'lancamento', 'aporte', 'lembrete', 'divida', 'simulacao', 'conteudo', 'recusa']),
    texto: textoCurto.nullish().transform((valor) => valor ?? ''),
    lancamentos: opcional(
        z.array(
            z.object({
                tipo: campoTexto,
                valor: numero,
                descricao: campoTexto,
                data: campoTexto,
                categoria: campoTexto,
                recurso: campoTexto,
            })
        )
    ),
    aporte: opcional(z.object({ meta: campoTexto, valor: numero })),
    lembrete: opcional(z.object({ titulo: campoTexto, data: campoTexto, valor: numero })),
    divida: opcional(z.object({ pessoa: campoTexto, direcao: campoTexto })),
    simulacao: opcional(z.object({ valor: numero, parcelas: numero, jurosMensal: numero })),
});

const resposta = (texto, metadados = {}) => ({ texto, metadados: { tipo: 'resposta', ...metadados } });

// ---------------------------------------------------------------- respostas por regras (RN-182)

const respostaDeSaldo = (contexto) => {
    const saldos = Object.entries(contexto.recursos.saldos ?? {}).filter(([, v]) => v !== 0);
    const nomes = { DINHEIRO: 'Dinheiro', VA: 'VA', VR: 'VR', VT: 'VT', POUPANCA: 'Poupança' };
    const detalhe = saldos.length ? ` (${saldos.map(([k, v]) => `${nomes[k] ?? k}: ${brl(v)}`).join(', ')})` : '';
    return `Seu saldo total é ${brl(contexto.saldoAcumulado)}${detalhe}.`;
};

const respostaDeGastos = (texto, contexto) => {
    const norm = normalizar(texto);
    const categoria = (contexto.categorias ?? []).find((c) => c.nome.length >= 3 && norm.includes(normalizar(c.nome)));
    if (categoria) return `Neste mês você gastou ${brl(categoria.atual)} em ${categoria.nome}.`;
    const { receitas, despesas, saldo } = contexto.resumo;
    return `Neste mês você recebeu ${brl(receitas)} e gastou ${brl(despesas)}, com saldo de ${brl(saldo)}.`;
};

const respostaDeMaiorCategoria = (contexto) => {
    const maior = (contexto.categorias ?? []).find((c) => c.atual > 0);
    if (!maior) return 'Ainda não há gastos registrados neste mês.';
    return `Sua maior categoria neste mês é ${maior.nome}, com ${brl(maior.atual)}.`;
};

const respostaDeOrcamento = (contexto) => {
    const itens = contexto.orcamento ?? [];
    if (!itens.length) return 'Você ainda não definiu limites de orçamento para este mês.';
    const criticos = itens.filter((o) => o.percentualUsado >= 80).sort((a, b) => b.percentualUsado - a.percentualUsado);
    if (!criticos.length) return 'Seu orçamento está em dia: nenhuma categoria passou de 80% do limite.';
    return `Atenção no orçamento: ${criticos.map((o) => `${o.categoria} em ${Math.round(o.percentualUsado)}% (${brl(o.gasto)} de ${brl(o.limite)})`).join('; ')}.`;
};

const respostaDeMetas = (contexto) => {
    const metas = contexto.metas ?? [];
    if (!metas.length) return 'Você não tem metas ativas no momento.';
    return `Suas metas: ${metas.map((m) => `${m.nome} em ${Math.round(m.percentual)}% (${brl(m.valorAtual)} de ${brl(m.valorAlvo)})`).join('; ')}.`;
};

/** Respostas determinísticas para quando a IA está fora do ar (ou respondeu algo inválido). */
const respostaPorRegras = async (usuarioId, texto, contexto, hoje) => {
    const norm = normalizar(texto);
    const limitado = { limitado: true };

    const lancamentos = interpretarLancamentos(texto, { hoje });
    if (lancamentos.itens.length) {
        const { previas } = await quickAddService.montarPrevias(usuarioId, lancamentos.itens, { hoje });
        if (previas.length) {
            return {
                texto: quickAddService.textoDasPrevias(previas, lancamentos.ignorados),
                metadados: { tipo: 'lancamentos', previas, ...limitado },
            };
        }
    }

    const simulacao = interpretarSimulacao(texto);
    if (simulacao) return respostaDeSimulacao(simulacao, contexto, limitado);

    if (/\b(divida|dividas|devo|devem|deve|emprestei|emprestimo)\b/.test(norm)) {
        const direcao = /\bme (devem|deve)\b|quem me deve/.test(norm)
            ? 'ME_DEVEM'
            : /\b(eu devo|devo a|devo para)\b/.test(norm)
              ? 'EU_DEVO'
              : null;
        const consulta = await chatActionService.consultarDividas(usuarioId, { direcao });
        return { texto: consulta.texto, metadados: { tipo: 'consulta', dividas: consulta.dividas, ...limitado } };
    }
    if (/\bsaldo\b|quanto tenho/.test(norm)) return resposta(respostaDeSaldo(contexto), limitado);
    if (/orcamento|limite/.test(norm)) return resposta(respostaDeOrcamento(contexto), limitado);
    if (/\bmetas?\b|objetivo/.test(norm)) return resposta(respostaDeMetas(contexto), limitado);
    if (/maior|mais gast|onde gasto/.test(norm)) return resposta(respostaDeMaiorCategoria(contexto), limitado);
    if (/\b(gastei|gasto|gastos|despesas?|receitas?|recebi)\b/.test(norm)) return resposta(respostaDeGastos(texto, contexto), limitado);

    return resposta(MSG_AJUDA_LIMITADA, limitado);
};

// ---------------------------------------------------------------- simulação

const respostaDeSimulacao = ({ valor, parcelas, jurosMensal }, contexto, extras = {}) => {
    const validada = validarCompra({ valor, parcelas, jurosMensal });
    if (validada.erro) return resposta(validada.erro, extras);
    const simulacao = simularCompra(validada.compra, baseDoContexto(contexto));
    return { texto: textoDaSimulacao(simulacao), metadados: { tipo: 'simulacao', simulacao, ...extras } };
};

// ---------------------------------------------------------------- respostas da IA

const aplicarRespostaDaIa = async (usuarioId, ia, textoUsuario, contexto, hoje) => {
    if (ia.tipo === 'recusa') return { texto: RECUSA_FIXA, metadados: { tipo: 'recusa' } };

    if (ia.tipo === 'lancamento') {
        let rascunhos = (ia.lancamentos ?? []).map((item) => ({ ...item, tipo: String(item.tipo ?? '').toUpperCase() }));
        let ignorados = 0;
        if (rascunhos.length > 5) {
            ignorados = rascunhos.length - 5;
            rascunhos = rascunhos.slice(0, 5);
        }
        if (!rascunhos.length) ({ itens: rascunhos, ignorados } = interpretarLancamentos(textoUsuario, { hoje }));
        const { previas, avisos = [] } = await quickAddService.montarPrevias(usuarioId, rascunhos, { hoje });
        if (!previas.length) {
            // DEV-1-04: sem prévia, a pergunta é sempre a do servidor.
            return resposta('Qual foi o valor e o que foi? Por exemplo: "gastei 45 no almoço".');
        }
        // Texto montado pelo servidor: o valor mostrado é exatamente o da prévia.
        const aviso = avisos.length ? ` Ignorei ${avisos.length} lançamento(s) que não consegui entender.` : '';
        return { texto: `${quickAddService.textoDasPrevias(previas, ignorados)}${aviso}`, metadados: { tipo: 'lancamentos', previas } };
    }

    if (ia.tipo === 'aporte') {
        const preparado = await chatActionService.prepararAporte(usuarioId, { meta: ia.aporte?.meta, valor: ia.aporte?.valor }, { hoje });
        return preparado.acao ? { texto: preparado.texto, metadados: { tipo: 'aporte', acao: preparado.acao } } : resposta(preparado.texto);
    }

    if (ia.tipo === 'lembrete') {
        const preparado = await chatActionService.prepararLembrete(usuarioId, {
            titulo: ia.lembrete?.titulo,
            data: ia.lembrete?.data,
            valor: ia.lembrete?.valor,
        });
        return preparado.acao
            ? { texto: preparado.texto, metadados: { tipo: 'lembrete', acao: preparado.acao } }
            : resposta(preparado.texto);
    }

    if (ia.tipo === 'divida') {
        const consulta = await chatActionService.consultarDividas(usuarioId, {
            pessoa: ia.divida?.pessoa,
            direcao: ia.divida?.direcao,
        });
        return { texto: consulta.texto, metadados: { tipo: 'consulta', dividas: consulta.dividas } };
    }

    if (ia.tipo === 'simulacao') {
        const local = interpretarSimulacao(textoUsuario);
        return respostaDeSimulacao(local?.valor ? local : { ...(ia.simulacao ?? {}) }, contexto);
    }

    // "resposta" (e "conteudo" sem pedido explícito do usuário, RN-179): só texto, conferido contra os números.
    const texto = limparTextoIa(ia.texto);
    if (!texto)
        return resposta(
            MSG_AJUDA_LIMITADA.replace(
                'Estou em modo limitado agora (a IA está fora do ar), mas ainda',
                'Posso te ajudar com saldo, gastos, orçamento, metas, dívidas e lançamentos. Eu ainda'
            )
        );
    if (!textoUsaSoNumerosDoPainel(texto, coletarNumeros(contexto))) {
        const alternativa = await respostaPorRegras(usuarioId, textoUsuario, contexto, hoje);
        return alternativa.texto === MSG_AJUDA_LIMITADA ? resposta(MSG_NUMEROS_INSEGUROS) : alternativa;
    }
    return resposta(texto);
};

/** DEV-1-11: tentativas recusadas não voltam para a IA pelo histórico. */
const historicoSeguro = (historico) =>
    historico
        .filter((m, i) => {
            if (m.papel === 'assistant') return m.conteudo !== RECUSA_FIXA;
            if (pareceInjecao(m.conteudo)) return false;
            const seguinte = historico[i + 1];
            return !(seguinte?.papel === 'assistant' && seguinte.conteudo === RECUSA_FIXA);
        })
        .map((m) => ({ papel: m.papel, conteudo: m.conteudo }));

const chamarIa = async (contexto, historico, textoUsuario) => {
    const { dados } = await aiProviderRouter.gerar({
        sistema: montarSistema(contexto),
        mensagens: [...historicoSeguro(historico), { papel: 'user', conteudo: textoUsuario }],
        json: true,
        temperatura: 0.2,
        maxTokens: 900,
        finalidade: 'chat',
    });
    const lida = respostaIaSchema.safeParse(dados);
    if (!lida.success) throw new Error('resposta da IA fora do formato');
    return lida.data;
};

/** Decide a resposta (sem gravar nada além das mensagens do chat). */
const decidirResposta = async (usuarioId, textoUsuario, historico, { hoje }) => {
    if (pareceInjecao(textoUsuario)) return { texto: RECUSA_FIXA, metadados: { tipo: 'recusa' } };

    const contexto = await chatContextService.montarContexto(usuarioId, { hoje });

    // Conteúdos: a trava é do servidor e só dispara com pedido explícito (RN-179).
    if (educationService.pediuConteudo(textoUsuario)) {
        const sugestoes = await educationService.sugerir(contexto, educationService.temasDoPedido(textoUsuario));
        const texto = sugestoes.videos.length
            ? 'Separei alguns vídeos de educação financeira com base nos seus gastos:'
            : 'Separei algumas buscas de educação financeira com base nos seus gastos:';
        return { texto, metadados: { tipo: 'conteudo', videos: sugestoes.videos, links: sugestoes.links } };
    }

    // Simulação com valor na frase: conta direta, sem depender da IA.
    const simulacaoLocal = interpretarSimulacao(textoUsuario);
    if (simulacaoLocal?.valor) return respostaDeSimulacao(simulacaoLocal, contexto);

    let ia;
    try {
        ia = await chamarIa(contexto, historico, textoUsuario);
    } catch (error) {
        logger.warn(`Chat: IA indisponível, respondendo por regras (${error.statusCode ?? error.message})`);
        return respostaPorRegras(usuarioId, textoUsuario, contexto, hoje);
    }
    return aplicarRespostaDaIa(usuarioId, ia, textoUsuario, contexto, hoje);
};

// ---------------------------------------------------------------- API do módulo

/** Conversa existente do usuário ou uma nova (título pelas primeiras palavras). */
const obterOuCriarConversa = async (usuarioId, conversaId, titulo) => {
    if (conversaId) return chatConversationService.buscarConversa(usuarioId, conversaId);
    const nova = await chatConversationService.criarConversa(usuarioId, titulo);
    return chatConversationService.buscarConversa(usuarioId, nova.id);
};

const responder = async (usuarioId, { conversaId, mensagem }) => {
    const textoUsuario = String(mensagem).trim();
    const hoje = todayInTimezone();
    const conversa = await obterOuCriarConversa(usuarioId, conversaId, chatConversationService.tituloDaMensagem(textoUsuario));
    const historico = await chatConversationService.ultimasMensagens(usuarioId, conversa.id, MENSAGENS_NO_HISTORICO);

    const doUsuario = await chatConversationService.registrarMensagem(usuarioId, conversa.id, { papel: 'user', conteudo: textoUsuario });
    const { texto, metadados } = await decidirResposta(usuarioId, textoUsuario, historico, { hoje });
    const doAssistente = await chatConversationService.registrarMensagem(usuarioId, conversa.id, {
        papel: 'assistant',
        conteudo: texto,
        metadados,
    });

    const atualizada = await chatConversationService.buscarConversa(usuarioId, conversa.id);
    return { conversa: mapConversa(atualizada), mensagemUsuario: mapMensagem(doUsuario), resposta: mapMensagem(doAssistente) };
};

/** Foto de cupom → prévia de despesa (RF-222). A imagem nunca é gravada. */
const responderComCupom = async (usuarioId, { conversaId, arquivo }) => {
    const hoje = todayInTimezone();
    if (conversaId) await chatConversationService.buscarConversa(usuarioId, conversaId);

    const { previas, texto } = await receiptService.lerCupom(usuarioId, arquivo, { hoje });
    const conversa = await obterOuCriarConversa(usuarioId, conversaId, 'Cupom fiscal');

    const doUsuario = await chatConversationService.registrarMensagem(usuarioId, conversa.id, {
        papel: 'user',
        conteudo: '📷 Enviei a foto de um cupom',
    });
    const doAssistente = await chatConversationService.registrarMensagem(usuarioId, conversa.id, {
        papel: 'assistant',
        conteudo: texto,
        metadados: { tipo: 'lancamentos', previas },
    });
    const atualizada = await chatConversationService.buscarConversa(usuarioId, conversa.id);
    return { conversa: mapConversa(atualizada), mensagemUsuario: mapMensagem(doUsuario), resposta: mapMensagem(doAssistente) };
};

const listarAtalhos = async (usuarioId) => {
    const hoje = todayInTimezone();
    const [contexto, dividas] = await Promise.all([
        chatContextService.montarContexto(usuarioId, { hoje }),
        prisma.divida.count({ where: { usuarioId, quitada: false } }),
    ]);
    return atalhosDoPerfil(contexto, { temDividas: dividas > 0 });
};

module.exports = {
    responder,
    responderComCupom,
    listarAtalhos,
    decidirResposta,
    respostaPorRegras,
    RECUSA_FIXA,
    MENSAGENS_NO_HISTORICO,
};
