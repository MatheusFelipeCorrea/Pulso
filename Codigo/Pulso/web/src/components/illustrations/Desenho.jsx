/** Moldura dos desenhos do Pulso. Decorativo: some para o leitor de tela, a não ser que receba `titulo`. */
export const Desenho = ({ viewBox = '0 0 240 160', tamanho, titulo, className, children, ...resto }) => (
  <svg
    viewBox={viewBox}
    height={tamanho}
    className={className}
    focusable="false"
    {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}
    {...resto}
  >
    {children}
  </svg>
)
