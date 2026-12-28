/** Falha de um provedor de IA. `status` é o HTTP devolvido (0 para timeout ou rede). */
class AiProviderError extends Error {
    constructor(message, { provedor, status = 0 } = {}) {
        super(message);
        this.name = 'AiProviderError';
        this.provedor = provedor;
        this.status = status;
    }
}

const redigir = (texto, segredos = []) =>
    segredos.filter(Boolean).reduce((acc, segredo) => acc.split(segredo).join('[REDACTED]'), String(texto ?? ''));

/** Lê o corpo de erro sem nunca deixar uma chave escapar para o log. */
const lerErro = async (response, segredos) => {
    const detalhe = await response.text().catch(() => '');
    let mensagem = detalhe;
    try {
        const json = JSON.parse(detalhe);
        mensagem = json?.error?.message ?? json?.message ?? detalhe;
        const motivo = Array.isArray(json?.error?.details) ? json.error.details.find((d) => d?.reason)?.reason : null;
        if (motivo && !String(mensagem).includes(motivo)) mensagem = `${motivo}: ${mensagem}`;
    } catch {
        // corpo não é JSON
    }
    return redigir(mensagem, segredos).slice(0, 300);
};

module.exports = { AiProviderError, redigir, lerErro };
