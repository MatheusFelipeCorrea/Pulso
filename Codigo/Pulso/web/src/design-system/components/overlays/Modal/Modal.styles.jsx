import { cva } from 'class-variance-authority'

export const modalOverlayVariants = cva('ds-modal-overlay')

export const modalContentVariants = cva('ds-modal', {
  variants: {
    size: {
      sm: 'ds-modal--sm',
      md: 'ds-modal--md',
      lg: 'ds-modal--lg',
      xl: 'ds-modal--xl',
      '2xl': 'ds-modal--2xl',
    },
  },
  defaultVariants: { size: 'md' },
})
