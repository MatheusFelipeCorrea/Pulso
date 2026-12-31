import { cn } from '@/design-system/utils/cn.js'
import { resolveBadgeIcon } from '@/components/badges/iconRegistry.jsx'
import { Pergunta } from '@/components/tela/Janela.jsx'

export function CategoryIconPicker({ icones = [], cores = [], valueIcon, valueCor, onChangeIcon, onChangeCor }) {
  return (
    <div className="category-icon-picker" style={{ '--cor': valueCor }}>
      <Pergunta titulo="Ícone">
        <div className="category-icon-picker__grid" role="group" aria-label="Ícone da categoria">
          {icones.map((icone) => (
            <button
              key={icone}
              type="button"
              aria-pressed={valueIcon === icone}
              aria-label={icone}
              className={cn('category-icon-picker__icon', valueIcon === icone && 'category-icon-picker__icon--ativo')}
              onClick={() => onChangeIcon?.(icone)}
            >
              {resolveBadgeIcon(icone, { size: 19 })}
            </button>
          ))}
        </div>
      </Pergunta>
      <Pergunta titulo="Cor">
        <div className="category-icon-picker__cores" role="group" aria-label="Cor da categoria">
          {cores.map((cor, i) => (
            <button
              key={cor}
              type="button"
              aria-pressed={valueCor === cor}
              aria-label={`Cor ${i + 1} de ${cores.length}`}
              className="category-icon-picker__cor"
              style={{ '--cor': cor }}
              onClick={() => onChangeCor?.(cor)}
            />
          ))}
        </div>
      </Pergunta>
    </div>
  )
}
