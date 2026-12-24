/**
 * O que o cliente vê de uma mensagem do chat. Os `metadados` guardam coisas só do servidor
 * (ids de categoria, meta e transações criadas): nunca saem daqui (RN-183).
 */

const HORAS_DESFAZER = 24;

const mapPrevia = ({ categoriaId, ...visivel }) => visivel;  

const mapAcao = ({ metaId, referenciaId, ...visivel }) => visivel;  

const expiraEmDoLote = (lote) => new Date(new Date(lote.confirmadoEm).getTime() + HORAS_DESFAZER * 3600 * 1000).toISOString();

const mapMetadados = (metadados) => {
    if (!metadados || typeof metadados !== 'object') return null;
    const { previas, acao, lote, videos, links, simulacao, dividas, limitado, tipo, atalhosOcultos } = metadados;
    const saida = { tipo: tipo ?? 'resposta' };
    if (limitado) saida.limitado = true;
    if (Array.isArray(previas)) saida.previas = previas.map(mapPrevia);
    if (acao) saida.acao = mapAcao(acao);
    if (lote?.confirmadoEm) {
        saida.lote = { confirmadoEm: lote.confirmadoEm, expiraEm: expiraEmDoLote(lote), desfeito: Boolean(lote.desfeito) };
    }
    if (videos) saida.videos = videos;
    if (links) saida.links = links;
    if (simulacao) saida.simulacao = simulacao;
    if (dividas) saida.dividas = dividas;
    if (atalhosOcultos) saida.atalhosOcultos = true;
    return saida;
};

const mapMensagem = (mensagem) => ({
    id: mensagem.id,
    conversaId: mensagem.conversaId,
    papel: mensagem.papel,
    conteudo: mensagem.conteudo,
    metadados: mapMetadados(mensagem.metadados),
    criadoEm: mensagem.criadoEm.toISOString(),
});

const mapConversa = (conversa) => ({
    id: conversa.id,
    titulo: conversa.titulo,
    criadoEm: conversa.criadoEm.toISOString(),
    atualizadoEm: conversa.atualizadoEm.toISOString(),
});

module.exports = { mapMensagem, mapConversa, mapMetadados, HORAS_DESFAZER, expiraEmDoLote };
