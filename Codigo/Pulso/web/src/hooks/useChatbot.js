import { useCallback, useEffect, useRef, useState } from 'react'
import * as chatbotService from '@/services/chatbotService.js'
import { mensagemDeErro, validarFoto } from '@/utils/chatbotUtils.js'

let contadorTemporario = 0
const mensagemTemporaria = (conteudo) => {
  contadorTemporario += 1
  return {
    id: `tmp-${contadorTemporario}`,
    papel: 'user',
    conteudo,
    metadados: null,
    criadoEm: new Date().toISOString(),
    temporaria: true,
  }
}

const subirConversa = (lista, conversa) => [conversa, ...lista.filter((c) => c.id !== conversa.id)]

/**
 * Estado do assistente: lista de conversas (estilo ChatGPT), mensagens da conversa aberta e as ações
 * sobre prévias (confirmar, descartar, desfazer). Todas as ações devolvem `{ ok, ... }` e a tela
 * decide como avisar o usuário.
 */
export function useChatbot({ comLista = true } = {}) {
  const [conversas, setConversas] = useState([])
  const [carregandoConversas, setCarregandoConversas] = useState(comLista)
  const [conversaId, setConversaId] = useState(null)
  const [mensagens, setMensagens] = useState([])
  const [carregandoMensagens, setCarregandoMensagens] = useState(false)
  const [erro, setErro] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [processandoIds, setProcessandoIds] = useState(() => new Set())
  const processando = processandoIds.size ? [...processandoIds].at(-1) : null
  const [atalhos, setAtalhos] = useState([])
  // Muda ao abrir outra conversa ou iniciar uma nova: a tela usa para limpar o rascunho da caixa de texto.
  const [chave, setChave] = useState(0)
  const conversaRef = useRef(null)
  const abertura = useRef(0)

  useEffect(() => {
    conversaRef.current = conversaId
  }, [conversaId])

  useEffect(() => {
    const controller = new AbortController()
    if (comLista) {
      chatbotService
        .listarConversas({ signal: controller.signal })
        .then(setConversas)
        .catch(() => {})
        .finally(() => {
          if (!controller.signal.aborted) setCarregandoConversas(false)
        })
    }
    chatbotService
      .listarAtalhos({ signal: controller.signal })
      .then(setAtalhos)
      .catch(() => {})
    return () => controller.abort()
  }, [comLista])

  const selecionar = useCallback(async (id) => {
    abertura.current += 1
    const minha = abertura.current
    setChave((n) => n + 1)
    setConversaId(id)
    setMensagens([])
    setErro(null)
    setCarregandoMensagens(true)
    try {
      const dados = await chatbotService.listarMensagens(id)
      if (minha === abertura.current) setMensagens(dados.mensagens ?? [])
    } catch (err) {
      if (minha === abertura.current) setErro(mensagemDeErro(err, 'Não foi possível abrir esta conversa.'))
    } finally {
      if (minha === abertura.current) setCarregandoMensagens(false)
    }
  }, [])

  const novaConversa = useCallback(() => {
    abertura.current += 1
    setChave((n) => n + 1)
    setConversaId(null)
    setMensagens([])
    setErro(null)
    setCarregandoMensagens(false)
  }, [])

  /** Passa a enviar na conversa informada sem baixar as mensagens (lançamento rápido). */
  const usarConversa = useCallback((id) => {
    conversaRef.current = id
    setConversaId(id)
  }, [])

  // Se o usuário trocou de conversa enquanto esperava, só o histórico é atualizado.
  const aplicarResposta = useCallback((temporaria, dados, origem) => {
    setConversas((atual) => subirConversa(atual, dados.conversa))
    if (origem !== abertura.current) return
    conversaRef.current = dados.conversa.id
    setConversaId(dados.conversa.id)
    setMensagens((atual) => [...atual.filter((m) => m.id !== temporaria.id), dados.mensagemUsuario, dados.resposta])
  }, [])

  const enviar = useCallback(
    async (texto) => {
      const conteudo = String(texto ?? '').trim()
      if (!conteudo) return { ok: false, erro: 'Escreva uma mensagem.' }
      const origem = abertura.current
      const temporaria = mensagemTemporaria(conteudo)
      setMensagens((atual) => [...atual, temporaria])
      setEnviando(true)
      try {
        const dados = await chatbotService.enviarMensagem({ conversaId: conversaRef.current, mensagem: conteudo })
        aplicarResposta(temporaria, dados, origem)
        return { ok: true, resposta: dados.resposta }
      } catch (err) {
        setMensagens((atual) => atual.filter((m) => m.id !== temporaria.id))
        return { ok: false, erro: mensagemDeErro(err, 'Não foi possível enviar a mensagem agora.') }
      } finally {
        setEnviando(false)
      }
    },
    [aplicarResposta]
  )

  const enviarCupom = useCallback(
    async (arquivo) => {
      const invalido = validarFoto(arquivo)
      if (invalido) return { ok: false, erro: invalido }
      const origem = abertura.current
      const temporaria = mensagemTemporaria('📷 Lendo o cupom…')
      setMensagens((atual) => [...atual, temporaria])
      setEnviando(true)
      try {
        const dados = await chatbotService.enviarCupom({ arquivo, conversaId: conversaRef.current })
        aplicarResposta(temporaria, dados, origem)
        return { ok: true, resposta: dados.resposta }
      } catch (err) {
        setMensagens((atual) => atual.filter((m) => m.id !== temporaria.id))
        return { ok: false, erro: mensagemDeErro(err, 'Não consegui ler esse cupom. Tente outra foto.') }
      } finally {
        setEnviando(false)
      }
    },
    [aplicarResposta]
  )

  const substituirMensagem = useCallback((nova) => {
    setMensagens((atual) => atual.map((m) => (m.id === nova.id ? nova : m)))
  }, [])

  const executar = useCallback(
    async (mensagem, chamada, erroPadrao) => {
      setProcessandoIds((atual) => new Set(atual).add(mensagem.id))
      try {
        const resultado = await chamada({ conversaId: mensagem.conversaId, mensagemId: mensagem.id })
        substituirMensagem(resultado.mensagem)
        return { ok: true, resultado }
      } catch (err) {
        return { ok: false, erro: mensagemDeErro(err, erroPadrao) }
      } finally {
        setProcessandoIds((atual) => {
          const proximo = new Set(atual)
          proximo.delete(mensagem.id)
          return proximo
        })
      }
    },
    [substituirMensagem]
  )

  const confirmarLancamentos = useCallback(
    (mensagem, previaIds) =>
      executar(
        mensagem,
        (alvo) => chatbotService.confirmarLancamentos({ ...alvo, previaIds }),
        'Não foi possível registrar os lançamentos.'
      ),
    [executar]
  )

  const desfazerLancamentos = useCallback(
    (mensagem) => executar(mensagem, chatbotService.desfazerLancamentos, 'Não foi possível desfazer os lançamentos.'),
    [executar]
  )

  const confirmarAcao = useCallback(
    (mensagem) => executar(mensagem, chatbotService.confirmarAcao, 'Não foi possível confirmar a ação.'),
    [executar]
  )

  const descartarPendentes = useCallback(
    (mensagem) => executar(mensagem, chatbotService.descartarPendentes, 'Não foi possível descartar.'),
    [executar]
  )

  const excluir = useCallback(async (id) => {
    try {
      await chatbotService.excluirConversa(id)
      setConversas((atual) => atual.filter((c) => c.id !== id))
      if (conversaRef.current === id) novaConversa()
      return { ok: true }
    } catch (err) {
      return { ok: false, erro: mensagemDeErro(err, 'Não foi possível excluir a conversa.') }
    }
  }, [novaConversa])

  const renomear = useCallback(async (id, titulo) => {
    try {
      const atualizada = await chatbotService.renomearConversa(id, titulo)
      setConversas((atual) => atual.map((c) => (c.id === id ? atualizada : c)))
      return { ok: true }
    } catch (err) {
      return { ok: false, erro: mensagemDeErro(err, 'Não foi possível renomear a conversa.') }
    }
  }, [])

  return {
    conversas,
    carregandoConversas,
    conversaId,
    mensagens,
    carregandoMensagens,
    erro,
    enviando,
    processando,
    processandoIds,
    atalhos,
    chave,
    selecionar,
    novaConversa,
    usarConversa,
    enviar,
    enviarCupom,
    confirmarLancamentos,
    desfazerLancamentos,
    confirmarAcao,
    descartarPendentes,
    excluir,
    renomear,
  }
}
