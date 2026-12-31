import { cn } from '../../../utils/cn.js'
import { cardVariants, ACCENT_COLORS } from './Card.styles.jsx'

/**
 * Card — container com header, body e footer opcionais
 */
export const Card = ({
  children,
  variant = 'default',
  padding = 'md',
  accentColor = 'primary',
  interactive = false,
  onClick,
  className,
  style,
  ...props
}) => {
  const isAccent = variant === 'accent'
  const accentStyle = isAccent
    ? { '--ds-card-accent': ACCENT_COLORS[accentColor] ?? accentColor, ...style }
    : style

  return (
    <div
      role={onClick || interactive ? 'button' : undefined}
      tabIndex={onClick || interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick(e)
              }
            }
          : undefined
      }
      className={cn(
        cardVariants({ variant, padding: variant === 'ghost' ? 'none' : padding, interactive: interactive || !!onClick }),
        className
      )}
      style={accentStyle}
      data-accent={isAccent ? accentColor : undefined}
      {...props}
    >
      {children}
    </div>
  )
}
