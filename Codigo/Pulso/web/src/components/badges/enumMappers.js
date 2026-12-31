/**
 * Mapeia enums do Prisma → kind do badgeCatalog / props do PulsoBadge.
 * Badges semânticas usam dados já persistidos; tags/categorias usam icone+cor.
 */

const RECURSO_KIND = {
  DINHEIRO: 'recurso.dinheiro',
  VA: 'recurso.va',
  VR: 'recurso.vr',
  VT: 'recurso.vt',
  POUPANCA: 'recurso.poupanca',
}

export const badgeKindFromRecurso = (recurso) => RECURSO_KIND[recurso] ?? null
