const CORES = ['azul', 'rosa', 'ciano', 'indigo', 'laranja', 'verde', 'roxo']

/** Cor firme para fundo com texto branco. Aceita cor de módulo ou uma cor CSS. */
export const corCheia = (cor) => (/^[a-z]+$/.test(cor) ? `var(--ds-mod-${cor}-solid)` : cor)

/** A mesma cor sempre para o mesmo item, sem guardar nada. */
export const corDoItem = (id) => {
  let soma = 0
  for (const letra of String(id ?? '')) soma = (soma * 31 + letra.charCodeAt(0)) % 9973
  return CORES[soma % CORES.length]
}
