export const PASSWORD_RULES = [
  {
    id: 'length',
    label: '8 letras ou mais',
    test: (value) => value.length >= 8,
  },
  {
    id: 'lower',
    label: 'Letra minúscula',
    test: (value) => /[a-z]/.test(value),
  },
  {
    id: 'upper',
    label: 'Letra maiúscula',
    test: (value) => /[A-Z]/.test(value),
  },
  {
    id: 'number',
    label: 'Número',
    test: (value) => /\d/.test(value),
  },
  {
    id: 'special',
    label: 'Um símbolo @$!%*?&#',
    test: (value) => /[@$!%*?&#]/.test(value),
  },
]

export function getPasswordStrength(password) {
  const passed = PASSWORD_RULES.filter((rule) => rule.test(password)).length

  if (!password) {
    return { label: 'Fraca', color: 'var(--ds-color-danger)', segments: 0, fillColor: 'var(--ds-color-danger)' }
  }

  if (passed <= 2) {
    return { label: 'Fraca', color: 'var(--ds-color-danger)', segments: 1, fillColor: 'var(--ds-color-danger)' }
  }

  if (passed <= 4) {
    return { label: 'Média', color: 'var(--ds-color-warning)', segments: 2, fillColor: 'var(--ds-color-warning)' }
  }

  return { label: 'Forte', color: 'var(--ds-color-success)', segments: 4, fillColor: 'var(--ds-color-success)' }
}

/** A API só aceita estes símbolos; acento, espaço e hífen são recusados. */
export const SO_ESTES_SIMBOLOS = 'Só letras sem acento, números e @$!%*?&#.'
export const temCaractereRecusado = (senha) => /[^A-Za-z\d@$!%*?&#]/.test(senha ?? '')

export function allPasswordRulesPassed(password) {
  return PASSWORD_RULES.every((rule) => rule.test(password))
}
