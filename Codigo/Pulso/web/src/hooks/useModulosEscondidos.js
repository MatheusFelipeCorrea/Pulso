import { useCallback, useSyncExternalStore } from 'react'
import { useAppSelector } from '@/store/hooks'

const CHAVE = 'pulso-menu-escondidos'
const NENHUM = []
const ouvintes = new Set()
const memoria = new Map()

const ler = (chave) => {
  if (memoria.has(chave)) return memoria.get(chave)
  let lista = NENHUM
  try {
    const salvo = JSON.parse(localStorage.getItem(chave) ?? '[]')
    if (Array.isArray(salvo) && salvo.length) lista = salvo
  } catch {
    // sem armazenamento ou texto estragado: mostra tudo
  }
  memoria.set(chave, lista)
  return lista
}

const assinar = (ouvinte) => {
  const outraAba = (event) => {
    if (!event.key?.startsWith(CHAVE)) return
    memoria.delete(event.key)
    ouvinte()
  }
  ouvintes.add(ouvinte)
  window.addEventListener('storage', outraAba)
  return () => {
    ouvintes.delete(ouvinte)
    window.removeEventListener('storage', outraAba)
  }
}

/** Partes do Pulso que a pessoa tirou do menu. Vale por conta e por aparelho, e não apaga nada. */
export function useModulosEscondidos() {
  const id = useAppSelector((state) => state.auth.user?.id)
  const chave = `${CHAVE}:${id ?? 'ninguem'}`
  const escondidos = useSyncExternalStore(assinar, () => ler(chave))
  const mostrar = useCallback(
    (modulo, visivel) => {
      const lista = ler(chave).filter((m) => m !== modulo)
      if (!visivel) lista.push(modulo)
      memoria.set(chave, lista)
      try {
        localStorage.setItem(chave, JSON.stringify(lista))
      } catch {
        // vale só nesta visita
      }
      ouvintes.forEach((avisar) => avisar())
    },
    [chave]
  )
  return [escondidos, mostrar]
}
