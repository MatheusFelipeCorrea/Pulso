const prisma = require('../../config/database');
const AppError = require('../../utils/appError');
const metaService = require('../metaService');
const reminderService = require('../reminderService');
const debtRepository = require('../../repositories/debtRepository');
const { mapDivida } = require('../../utils/debtMapper');
const { dataValida } = require('./chatDates');
const { normalizar } = require('./quickAddParser');
const chatConversationService = require('./chatConversationService');
const { mapMensagem } = require('./chatMessageMapper');

/**
 * Ações do chat além do lançamento (PULSO-FEAT-113): aporte em meta, lembrete e consulta de dívida.
 * Meta e dívida são achadas por NOME, só entre os dados do próprio usuário — nunca por id vindo da
 * mensagem ou da IA. Nome ambíguo vira pergunta, nunca chute (RN-183).
 */

const MAX_VALOR = 10_000_000;
const MAX_ITENS_DIVIDA = 10;

const emConfirmacao = new Set();

const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const round2 = (n) => Math.round(Number(n) * 100) / 100;
const dataBr = (iso) => iso.split('-').reverse().join('/');

const limparTitulo = (texto) =>
    String(texto ?? '')
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001F\u007F]/g, ' ')
        .replace(/https?:\/\/\S+/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 120);

const resolverPorNome = (itens, nome, { campo = 'nome' } = {}) => {
    const alvo = normalizar(nome).trim();
    if (!alvo) {
        return itens.length === 1 ? { item: itens[0] } : { ambiguos: itens.map((i) => i[campo]) };
    }
    const exatos = itens.filter((i) => normalizar(i[campo]).trim() === alvo);
    if (exatos.length === 1) return { item: exatos[0] };
    const parecidos = exatos.length > 1 ? exatos : itens.filter((i) => normalizar(i[campo]).includes(alvo) || alvo.includes(normalizar(i[campo]).trim()));
    if (parecidos.length === 1) return { item: parecidos[0] };
    if (parecidos.length > 1) return { ambiguos: parecidos.map((i) => i[campo]) };
    return { nenhum: true };
};

/** Aporte em meta: devolve a prévia ou a pergunta que falta (sem gravar nada). */
const prepararAporte = async (usuarioId, { meta, valor }, { hoje }) => {
    const valorAporte = round2(valor);
    if (!(valorAporte > 0) || valorAporte > MAX_VALOR) {
        return { texto: 'Quanto você quer guardar? Diga o valor, por exemplo: "guardar 200 na meta viagem".' };
    }

    const metas = await prisma.meta.findMany({
        where: { usuarioId, status: 'ATIVA' },
        select: { id: true, nome: true, valorAlvo: true, valorAtual: true },
    });
    if (!metas.length) return { texto: 'Você não tem metas ativas. Crie uma meta em Metas para começar a guardar dinheiro.' };

    const resolvida = resolverPorNome(metas, meta);
    if (resolvida.ambiguos) {
        return { texto: `Em qual meta? Você tem: ${resolvida.ambiguos.join(', ')}.` };
    }
    if (resolvida.nenhum) {
        return { texto: `Não achei uma meta ativa com esse nome. Suas metas: ${metas.map((m) => m.nome).join(', ')}.` };
    }

    const alvo = resolvida.item;
    const restante = round2(Number(alvo.valorAlvo) - Number(alvo.valorAtual));
    if (valorAporte > restante) {
        return { texto: `Esse valor passa do que falta para a meta "${alvo.nome}" (${brl(restante)}). Quer guardar um valor menor?` };
    }
    return {
        texto: `Vou guardar ${brl(valorAporte)} na meta "${alvo.nome}". Confirma?`,
        acao: {
            tipo: 'APORTE',
            status: 'PENDENTE',
            metaId: alvo.id,
            metaNome: alvo.nome,
            valor: valorAporte,
            valorRestante: restante,
            data: hoje,
        },
    };
};

/** Lembrete de conta: título, data e valor opcional. */
const prepararLembrete = async (usuarioId, { titulo, data, valor }) => {
    const tituloLimpo = limparTitulo(titulo);
    if (!tituloLimpo) return { texto: 'Qual é o lembrete? Diga o que e quando, por exemplo: "me lembra de pagar a luz dia 10".' };
    if (!dataValida(data)) return { texto: 'Para quando é o lembrete? Diga o dia, por exemplo "dia 10" ou "05/01".' };

    const valorNumero = valor == null || valor === '' ? null : round2(valor);
    if (valorNumero != null && (!(valorNumero > 0) || valorNumero > MAX_VALOR)) {
        return { texto: 'O valor do lembrete precisa ser maior que zero.' };
    }
    return {
        texto: `Vou criar o lembrete "${tituloLimpo}" para ${dataBr(data)}${valorNumero ? ` (${brl(valorNumero)})` : ''}. Confirma?`,
        acao: { tipo: 'LEMBRETE', status: 'PENDENTE', titulo: tituloLimpo, valor: valorNumero, dataVencimento: data },
    };
};

/** Confirma a ação pendente guardada na mensagem (aporte ou lembrete). */
const confirmarAcao = async (usuarioId, { conversaId, mensagemId }) => {
    const mensagem = await chatConversationService.buscarMensagemDoAssistente(usuarioId, conversaId, mensagemId);
    const acao = mensagem.metadados?.acao;
    if (!acao) throw new AppError('Esta mensagem não tem uma ação para confirmar', 404);
    if (acao.status !== 'PENDENTE') throw new AppError('Esta ação já foi tratada', 409);

    if (emConfirmacao.has(mensagem.id)) throw new AppError('Esta ação já está sendo confirmada', 409);
    emConfirmacao.add(mensagem.id);
    try {
        let referenciaId = null;
        if (acao.tipo === 'APORTE') {
            const aporte = await metaService.registrarAporte(usuarioId, acao.metaId, { valor: acao.valor, data: acao.data });
            referenciaId = aporte?.id ?? null;
        } else if (acao.tipo === 'LEMBRETE') {
            const lembrete = await reminderService.criarLembrete(usuarioId, {
                titulo: acao.titulo,
                valor: acao.valor ?? undefined,
                dataVencimento: acao.dataVencimento,
                categoria: 'OUTRO',
            });
            referenciaId = lembrete?.id ?? null;
        } else {
            throw new AppError('Ação desconhecida', 400);
        }
        const atualizada = await chatConversationService.atualizarMetadados(mensagem.id, {
            ...mensagem.metadados,
            acao: { ...acao, status: 'CONFIRMADA', referenciaId },
        });
        return { mensagem: mapMensagem(atualizada) };
    } finally {
        emConfirmacao.delete(mensagem.id);
    }
};

/** Dívidas em aberto do usuário (todas, ou de uma pessoa). Texto e números vêm do servidor. */
const consultarDividas = async (usuarioId, { pessoa, direcao } = {}) => {
    const brutas = await debtRepository.listarAtivasComPagamentos(usuarioId);
    let dividas = brutas.map(mapDivida).filter((d) => !d.quitada && Number(d.valorRestante) > 0);

    if (direcao === 'ME_DEVEM' || direcao === 'EU_DEVO') dividas = dividas.filter((d) => d.direcao === direcao);
    const alvo = normalizar(pessoa).trim();
    if (alvo) dividas = dividas.filter((d) => normalizar(d.nomePessoa).includes(alvo));

    dividas.sort((a, b) => Number(b.valorRestante) - Number(a.valorRestante));
    const total = (lista) => round2(lista.reduce((acc, d) => acc + Number(d.valorRestante), 0));
    const meDevem = dividas.filter((d) => d.direcao === 'ME_DEVEM');
    const euDevo = dividas.filter((d) => d.direcao === 'EU_DEVO');

    const itens = dividas.slice(0, MAX_ITENS_DIVIDA).map((d) => ({
        pessoa: d.nomePessoa,
        direcao: d.direcao,
        valorRestante: Number(d.valorRestante),
        prazoDevolucao: d.prazoDevolucao ? d.prazoDevolucao.slice(0, 10) : null,
    }));
    const resumo = { itens, totalMeDevem: total(meDevem), totalEuDevo: total(euDevo), quantidade: dividas.length };

    if (!dividas.length) {
        return {
            dividas: resumo,
            texto: alvo ? 'Não encontrei dívidas em aberto com essa pessoa.' : 'Você não tem dívidas em aberto. 🎉',
        };
    }
    const partes = [];
    if (meDevem.length) partes.push(`te devem ${brl(resumo.totalMeDevem)} (${meDevem.length})`);
    if (euDevo.length) partes.push(`você deve ${brl(resumo.totalEuDevo)} (${euDevo.length})`);
    return { dividas: resumo, texto: `Em aberto: ${partes.join(' e ')}.` };
};

module.exports = { prepararAporte, prepararLembrete, confirmarAcao, consultarDividas, resolverPorNome };
