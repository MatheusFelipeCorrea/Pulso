import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export const diasPraIr = (iso, hoje = new Date()) => (iso ? differenceInCalendarDays(parseISO(iso), hoje) : null)

export const diaPorExtenso = (iso) =>
  iso ? format(parseISO(iso), "d 'de' MMMM 'de' yyyy", { locale: ptBR }) : 'Sem data'

export function falarFalta(dias) {
  if (dias === null) return null
  if (dias < 0) return 'Já fui'
  if (dias === 0) return 'É hoje!'
  return dias === 1 ? 'É amanhã' : `Faltam ${dias} dias`
}

/** As próximas da mais perto para a mais longe; as que passaram, da mais recente para a mais antiga. */
export function separarViagens(viagens = [], hoje = new Date()) {
  const com = viagens.map((v) => ({ v, dias: diasPraIr(v.dataPrevista, hoje) }))
  return {
    frente: com
      .filter(({ dias }) => dias === null || dias >= 0)
      .sort((a, b) => (a.dias ?? Infinity) - (b.dias ?? Infinity))
      .map(({ v }) => v),
    fui: com
      .filter(({ dias }) => dias !== null && dias < 0)
      .sort((a, b) => b.dias - a.dias)
      .map(({ v }) => v),
  }
}
