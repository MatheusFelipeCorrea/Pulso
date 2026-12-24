/**
 * Rótulos e cores da gamificação (PULSO-TASK-259). As cores são tokens `--ds-*` de
 * `styles/pulso-components.css`, com variação para o tema escuro.
 */

export const RARIDADES = {
  COMUM: { label: 'Comum', cor: 'var(--ds-rarity-comum)' },
  RARA: { label: 'Rara', cor: 'var(--ds-rarity-rara)' },
  EPICA: { label: 'Épica', cor: 'var(--ds-rarity-epica)' },
  LENDARIA: { label: 'Lendária', cor: 'var(--ds-rarity-lendaria)' },
}

export const CATEGORIAS = {
  PRIMEIROS_PASSOS: { label: 'Primeiros passos', cor: 'var(--ds-achievement-primeiros-passos)' },
  CONSTANCIA: { label: 'Constância', cor: 'var(--ds-achievement-constancia)' },
  REGISTRO: { label: 'Registro', cor: 'var(--ds-achievement-registro)' },
  ORCAMENTO: { label: 'Orçamento', cor: 'var(--ds-achievement-orcamento)' },
  METAS: { label: 'Metas', cor: 'var(--ds-achievement-metas)' },
  DIVIDAS: { label: 'Dívidas', cor: 'var(--ds-achievement-dividas)' },
  ECONOMIA: { label: 'Economia', cor: 'var(--ds-achievement-economia)' },
  CONHECIMENTO: { label: 'Conhecimento', cor: 'var(--ds-achievement-conhecimento)' },
  DESAFIOS: { label: 'Desafios', cor: 'var(--ds-achievement-desafios)' },
  VIAGENS_GRUPOS: { label: 'Viagens e grupos', cor: 'var(--ds-achievement-viagens-grupos)' },
  ELOS: { label: 'Elos', cor: 'var(--ds-achievement-elos)' },
}

export const ELOS = {
  BRONZE: { nome: 'Bronze', forma: 'escudo' },
  PRATA: { nome: 'Prata', forma: 'escudo' },
  OURO: { nome: 'Ouro', forma: 'asas' },
  PLATINA: { nome: 'Platina', forma: 'asas' },
  DIAMANTE: { nome: 'Diamante', forma: 'coroa' },
  LENDARIO: { nome: 'Lendário', forma: 'coroa' },
}

export const DIVISOES = ['III', 'II', 'I']

export const raridadeDe = (raridade) => RARIDADES[raridade] ?? RARIDADES.COMUM

export const categoriaDe = (categoria) => CATEGORIAS[categoria] ?? CATEGORIAS.PRIMEIROS_PASSOS

export const rotuloDaConquista = ({ nome, raridade, desbloqueada, nova, progresso }) => {
  const partes = [nome, `conquista ${raridadeDe(raridade).label.toLowerCase()}`]
  if (desbloqueada) partes.push(nova ? 'desbloqueada agora' : 'desbloqueada')
  else if (progresso?.alvo) partes.push(`bloqueada, ${progresso.atual} de ${progresso.alvo}`)
  else partes.push('bloqueada')
  return partes.join(', ')
}

export const eloDe = (tier) => ELOS[tier] ?? ELOS.BRONZE

export const corDoElo = (tier) => {
  const chave = (ELOS[tier] ? tier : 'BRONZE').toLowerCase()
  return { de: `var(--ds-elo-${chave}-from)`, para: `var(--ds-elo-${chave}-to)` }
}
