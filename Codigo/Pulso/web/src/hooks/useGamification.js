import { useCallback, useEffect, useRef, useState } from 'react'
import * as gamificationService from '@/services/gamificationService.js'

const mensagemDeErro = (error, padrao) => error?.response?.data?.message ?? padrao

/**
 * Um bloco da tela: carrega, guarda `{ dados, carregando, erro }` e recarrega sob demanda.
 * `recarregar({ silencioso: true })` troca os dados sem voltar ao esqueleto de carregamento.
 * Mudar `chave` (ex.: um filtro) recarrega com o `carregar` atual.
 */
export function useRecurso(carregar, mensagem, chave = null) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: null })
  const [versao, setVersao] = useState(0)
  const [chaveAtual, setChaveAtual] = useState(chave)
  // filtro novo: os dados do anterior não podem aparecer com o nome deste
  if (chave !== chaveAtual) {
    setChaveAtual(chave)
    setEstado({ dados: null, carregando: true, erro: null })
  }
  const silenciosoRef = useRef(false)
  const carregarRef = useRef(carregar)

  useEffect(() => {
    carregarRef.current = carregar
  }, [carregar])

  useEffect(() => {
    const controle = new AbortController()
    const silencioso = silenciosoRef.current
    silenciosoRef.current = false
    if (!silencioso) setEstado((atual) => ({ ...atual, carregando: true, erro: null }))
    carregarRef
      .current({ signal: controle.signal })
      .then((dados) => setEstado({ dados, carregando: false, erro: null }))
      .catch((error) => {
        if (controle.signal.aborted || error?.code === 'ERR_CANCELED') return
        setEstado((atual) => ({ ...atual, carregando: false, erro: mensagemDeErro(error, mensagem) }))
      })
    return () => controle.abort()
  }, [versao, mensagem, chave])

  const recarregar = useCallback(({ silencioso = false } = {}) => {
    silenciosoRef.current = silencioso
    setVersao((v) => v + 1)
  }, [])

  return { ...estado, recarregar }
}

const carregarResumo = (opcoes) => gamificationService.obterResumo(opcoes)
const carregarHistorico = (opcoes) => gamificationService.obterHistoricoXp({ dias: 7 }, opcoes)
const carregarConquistas = (opcoes) => gamificationService.listarConquistas(opcoes)

/**
 * Estado da tela `/achievements`: resumo, histórico de XP da semana e catálogo de conquistas, cada um
 * com o seu carregamento e erro (um bloco que falha não derruba os outros), mais o interruptor do módulo.
 */
export function useGamification() {
  const resumo = useRecurso(carregarResumo, 'Não consegui abrir seu progresso.')
  const historico = useRecurso(carregarHistorico, 'Não consegui abrir seu XP.')
  const conquistas = useRecurso(carregarConquistas, 'Não consegui abrir as conquistas.')
  const [alternando, setAlternando] = useState(false)
  const [erroModulo, setErroModulo] = useState(null)

  const { recarregar: recarregarResumo } = resumo
  const { recarregar: recarregarHistorico } = historico
  const { recarregar: recarregarConquistas } = conquistas

  const recarregar = useCallback(
    (opcoes) => {
      recarregarResumo(opcoes)
      recarregarHistorico(opcoes)
      recarregarConquistas(opcoes)
    },
    [recarregarResumo, recarregarHistorico, recarregarConquistas]
  )

  const alternarModulo = useCallback(
    async (ativa) => {
      setAlternando(true)
      setErroModulo(null)
      try {
        await gamificationService.atualizarPreferencias({ ativa })
        recarregar({ silencioso: true })
        return true
      } catch (error) {
        setErroModulo(mensagemDeErro(error, 'Não consegui mudar o jogo. Tenta de novo.'))
        return false
      } finally {
        setAlternando(false)
      }
    },
    [recarregar]
  )

  const moduloAtivo = resumo.dados ? resumo.dados.ativa !== false : null

  return { resumo, historico, conquistas, moduloAtivo, alternarModulo, alternando, erroModulo, recarregar }
}
