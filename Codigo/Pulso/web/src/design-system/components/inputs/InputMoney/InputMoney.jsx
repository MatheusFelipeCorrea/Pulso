import { forwardRef, useId, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { cn } from '../../../utils/cn.js'
import {
  inputWrapperVariants,
  inputLabelVariants,
  inputHelperVariants,
} from '../shared/inputField.styles.jsx'
import { formatMoneyMask, digitsToNumber, parseMoneyText } from '../../../utils/formatMoneyInput.js'

/**
 * InputMoney — campo monetário com máscara BRL (#.##0,00)
 * onChange retorna number (ex: 1500.00)
 */
export const InputMoney = forwardRef(
  (
    {
      label,
      value = 0,
      onChange,
      error,
      disabled = false,
      required = false,
      size = 'default',
      prefix = 'R$',
      locale = 'pt-BR',
      placeholder = '0,00',
      helperText,
      conversionText,
      id: idProp,
      className,
      onFocus,
      onBlur,
      ...rest
    },
    ref
  ) => {
    const generatedId = useId()
    const inputId = idProp ?? generatedId
    const errorId = `${inputId}-error`
    const [isFocused, setIsFocused] = useState(false)

    const hasError = Boolean(error)
    const isLarge = size === 'large'

    const labelState = disabled
      ? 'disabled'
      : hasError
        ? 'error'
        : isFocused
          ? 'focused'
          : 'default'

    const displayValue = value > 0 || isFocused ? formatMoneyMask(value, locale) : ''

    const handleChange = (e) => {
      onChange?.(digitsToNumber(e.target.value))
    }

    const handlePaste = (e) => {
      const colado = parseMoneyText(e.clipboardData?.getData('text'))
      e.preventDefault()
      if (colado != null) onChange?.(colado)
    }

    const campo = {
      ref,
      id: inputId,
      type: 'text',
      inputMode: 'numeric',
      value: displayValue,
      onChange: handleChange,
      onPaste: handlePaste,
      disabled,
      placeholder,
      'aria-invalid': hasError || undefined,
      'aria-describedby': hasError ? errorId : undefined,
      onFocus: (e) => {
        setIsFocused(true)
        onFocus?.(e)
      },
      onBlur: (e) => {
        setIsFocused(false)
        onBlur?.(e)
      },
      ...rest,
    }

    const inputClass = cn(
      'bg-transparent text-[var(--ds-color-text)] placeholder:text-[var(--ds-color-placeholder)]',
      'border-0 outline-none focus:outline-none focus-visible:outline-none',
      'disabled:cursor-not-allowed'
    )

    return (
      <div className={cn(inputWrapperVariants(), className)}>
        {label && (
          <label htmlFor={inputId} className={inputLabelVariants({ state: labelState })}>
            {label}
            {required && <span className="text-[var(--ds-color-danger)] ml-0.5">*</span>}
          </label>
        )}

        {isLarge ? (
          <div className={cn('ds-valor', hasError && 'ds-valor--erro', disabled && 'opacity-50')}>
            <span className="ds-valor__moeda" aria-hidden="true">
              {prefix}
            </span>
            <input
              {...campo}
              aria-label={label ? undefined : (rest['aria-label'] ?? 'Valor')}
              className={cn('ds-valor__campo', displayValue.length > 10 && 'ds-valor__campo--longo')}
            />
          </div>
        ) : (
          <div
            className={cn(
              'ds-input-container',
              hasError && 'ds-input-container--error',
              disabled && 'ds-input-container--disabled'
            )}
          >
            <span className="shrink-0 select-none font-semibold text-[var(--ds-color-text-secondary)]" aria-hidden="true">
              {prefix}
            </span>
            <input {...campo} className={cn(inputClass, 'min-w-0 flex-1 text-[length:var(--ds-font-size-16)] font-semibold')} />
          </div>
        )}

        {hasError && (
          <p id={errorId} className={cn(inputHelperVariants({ type: 'error' }), 'flex items-center gap-1')} role="alert">
            <AlertTriangle size={14} className="shrink-0" />
            {error}
          </p>
        )}
        {!hasError && helperText && (
          <p className={inputHelperVariants({ type: 'helper' })}>{helperText}</p>
        )}
        {!hasError && conversionText && (
          <p className="text-xs text-[var(--ds-color-info)]">{conversionText}</p>
        )}
      </div>
    )
  }
)

InputMoney.displayName = 'InputMoney'
