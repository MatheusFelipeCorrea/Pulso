import { lazy } from 'react'

const CHAVE = 'pulso:tela-recarregada'

const marcar = (valor) => {
  try {
    if (valor) window.sessionStorage.setItem(CHAVE, valor)
    else window.sessionStorage.removeItem(CHAVE)
    return true
  } catch {
    return false
  }
}

const jaRecarregou = () => {
  try {
    return window.sessionStorage.getItem(CHAVE) === '1'
  } catch {
    return true
  }
}

/**
 * Tela baixada só quando abre. Depois de uma versão nova no ar, o pacote antigo some do servidor:
 * nesse caso recarrega a página uma vez para pegar a versão atual, sem entrar em laço.
 */
export const abrirTela = async (importar, recarregar = () => window.location.reload()) => {
  try {
    const modulo = await importar()
    marcar(null)
    return modulo
  } catch (erro) {
    if (jaRecarregou() || !marcar('1')) throw erro
    recarregar()
    return new Promise(() => {})
  }
}

export const telaSobDemanda = (importar) => lazy(() => abrirTela(importar))
