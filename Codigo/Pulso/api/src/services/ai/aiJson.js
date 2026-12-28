/**
 * Extrai o primeiro objeto JSON de uma resposta de LLM. Aceita texto puro, bloco ```json``` e
 * texto antes/depois do objeto. Devolve `null` quando não há JSON válido.
 */
const extrairJson = (texto) => {
    if (typeof texto !== 'string') return null;
    const limpo = texto.trim();
    if (!limpo) return null;

    const cercado = limpo.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidato = cercado ? cercado[1].trim() : limpo;
    const inicio = candidato.indexOf('{');
    const fim = candidato.lastIndexOf('}');
    if (inicio < 0 || fim <= inicio) return null;
    // DEV-1-26: array não é aceito, mesmo quando contém um objeto.
    if (candidato.startsWith('[') || /\[\s*$/.test(candidato.slice(0, inicio))) return null;

    try {
        const valor = JSON.parse(candidato.slice(inicio, fim + 1));
        return valor && typeof valor === 'object' && !Array.isArray(valor) ? valor : null;
    } catch {
        return null;
    }
};

module.exports = { extrairJson };
