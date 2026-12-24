import { radioCircleVariants, radioDotVariants } from './Radio.styles.jsx'

/**
 * RadioIndicator — só o círculo do Radio do DS, para cards de opção com layout próprio.
 * Use logo após um `<input type="radio" className="sr-only">` (o foco aparece no círculo).
 */
export const RadioIndicator = ({ checked = false, disabled = false }) => (
  <span
    className={radioCircleVariants()}
    data-checked={checked ? 'true' : 'false'}
    data-disabled={disabled ? 'true' : 'false'}
    aria-hidden="true"
  >
    {checked ? <span className={radioDotVariants()} /> : null}
  </span>
)
