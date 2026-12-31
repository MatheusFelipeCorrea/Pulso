import { Check } from 'lucide-react'
import { PASSWORD_RULES, getPasswordStrength } from '@/utils/passwordStrength.js'

export function PasswordStrengthBar({ password }) {
  if (!password) return null

  const strength = getPasswordStrength(password)

  return (
    <div className="forca-senha">
      <p className="forca-senha__label">
        Força da senha:{' '}
        <strong style={{ color: strength.color }}>{strength.label}</strong>
      </p>
      <div className="forca-senha__bar" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className="forca-senha__segment"
            style={{
              backgroundColor:
                index < strength.segments ? strength.fillColor : undefined,
            }}
          />
        ))}
      </div>
    </div>
  )
}

export function PasswordRulesChecklist({ password }) {
  return (
    <ul className="regras-senha" aria-label="Regras da senha">
      {PASSWORD_RULES.map((rule) => {
        const passou = rule.test(password ?? '')
        return (
          <li key={rule.id} className={passou ? 'regras-senha__ok' : undefined}>
            <span aria-hidden="true">{passou ? <Check size={14} strokeWidth={3} /> : null}</span>
            {rule.label}
            {passou ? <span className="sr-only">, ok</span> : null}
          </li>
        )
      })}
    </ul>
  )
}
