import { cva } from 'class-variance-authority'

/**
 * Tooltip Variants usando CVA
 * 
 * Dica contextual que aparece ao passar o mouse ou focar
 * Suporta 4 posições e tema dark/light
 */

export const tooltipWrapperVariants = cva(
  'relative inline-flex min-w-0',
  {
    variants: {
      // Se o wrapper deve ocupar largura total
      fullWidth: {
        true: 'flex w-full',
      },
    },
    defaultVariants: {
      fullWidth: false,
    },
  }
)
