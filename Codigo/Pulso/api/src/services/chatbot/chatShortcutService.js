/**
 * Atalhos do chat (RF-221): catálogo FIXO, escolhido pelo perfil do usuário. Os textos nunca
 * levam dado pessoal; o `id` é estável e a `mensagem` é o que o clique envia ao chat.
 */

const MAX_ATALHOS = 6;

const CATALOGO = [
    { id: 'saldo', rotulo: 'Meu saldo', mensagem: 'Qual é o meu saldo?', prioridade: 10, vale: () => true },
    { id: 'gastos-mes', rotulo: 'Quanto gastei este mês?', mensagem: 'Quanto gastei este mês?', prioridade: 20, vale: (c) => c.temDados },
    {
        id: 'maior-categoria',
        rotulo: 'Onde mais gasto?',
        mensagem: 'Qual foi a minha maior categoria de gasto este mês?',
        prioridade: 30,
        vale: (c) => (c.categorias ?? []).some((cat) => cat.atual > 0),
    },
    { id: 'lancar-gasto', rotulo: 'Lançar um gasto', mensagem: 'Quero lançar um gasto', prioridade: 25, vale: () => true },
    {
        id: 'orcamento',
        rotulo: 'Meu orçamento',
        mensagem: 'Como está o meu orçamento este mês?',
        prioridade: 15,
        vale: (c) => (c.orcamento ?? []).some((o) => o.percentualUsado >= 80),
    },
    {
        id: 'metas',
        rotulo: 'Minhas metas',
        mensagem: 'Como estão as minhas metas?',
        prioridade: 35,
        vale: (c) => (c.metas ?? []).length > 0,
    },
    {
        id: 'beneficios',
        rotulo: 'Saldo de VA/VR',
        mensagem: 'Quanto tenho de saldo em VA e VR?',
        prioridade: 40,
        vale: (c) => Boolean(c.perfil?.usaVa || c.perfil?.usaVr),
    },
    {
        id: 'dividas',
        rotulo: 'Minhas dívidas',
        mensagem: 'Quais dívidas eu tenho em aberto?',
        prioridade: 45,
        vale: (c, extras) => extras.temDividas,
    },
    {
        id: 'simular',
        rotulo: 'Simular uma compra',
        mensagem: 'Posso comprar algo de R$ 500 em 5 vezes?',
        prioridade: 50,
        vale: (c) => c.temDados,
    },
    {
        id: 'conteudos',
        rotulo: 'Dicas de educação financeira',
        mensagem: 'Me indique conteúdos de educação financeira',
        prioridade: 60,
        vale: () => true,
    },
];

/** Até 6 atalhos relevantes, na ordem de prioridade. */
const atalhosDoPerfil = (contexto, extras = {}) =>
    CATALOGO.filter((atalho) => atalho.vale(contexto, { temDividas: false, ...extras }))
        .sort((a, b) => a.prioridade - b.prioridade)
        .slice(0, MAX_ATALHOS)
        .map(({ id, rotulo, mensagem }) => ({ id, rotulo, mensagem }));

module.exports = { atalhosDoPerfil, CATALOGO, MAX_ATALHOS };
