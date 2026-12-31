import { cva } from 'class-variance-authority'

export const pickerTriggerContainerVariants = cva('ds-picker-container', {
  variants: {
    open: {
      true: 'ds-picker-container--open',
      false: '',
    },
    error: {
      true: 'ds-picker-container--error',
      false: '',
    },
    disabled: {
      true: 'ds-picker-container--disabled',
      false: '',
    },
  },
  defaultVariants: { open: false, error: false, disabled: false },
})

export const pickerTriggerButtonVariants = cva('ds-picker-trigger')

export const pickerDropdownVariants = cva('ds-picker-dropdown')
