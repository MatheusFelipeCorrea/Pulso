import { Check, EyeOff, Monitor, Moon, Sun } from 'lucide-react'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { useTheme } from '@/design-system/hooks/useTheme.js'
import { useValoresOcultos } from '@/hooks/useValoresOcultos.js'
import { Grupo, Linha } from './ui.jsx'

const TEMAS = [
  { id: 'light', titulo: 'Claro', icone: Sun },
  { id: 'dark', titulo: 'Escuro', icone: Moon },
  { id: 'system', titulo: 'Sistema', icone: Monitor },
]

export function AparenciaSection() {
  const { preference, setThemePreference } = useTheme()
  const [ocultos, setOcultos] = useValoresOcultos()

  return (
    <div className="cfg-stack">
      <section className="cfg-group">
        <h3 id="cfg-tema">Tema</h3>
        <div className="cfg-themes" role="radiogroup" aria-labelledby="cfg-tema">
          {TEMAS.map(({ id, titulo, icone: Icone }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={preference === id}
              className="cfg-theme"
              onClick={() => setThemePreference(id)}
            >
              <span className={`cfg-theme__preview cfg-theme__preview--${id}`} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="cfg-theme__name">
                <Icone size={16} aria-hidden />
                {titulo}
                {preference === id ? <Check size={16} className="cfg-theme__check" aria-hidden /> : null}
              </span>
            </button>
          ))}
        </div>
      </section>
      <Grupo titulo="Privacidade na tela">
        <Linha
          icone={EyeOff}
          titulo="Ocultar valores"
          descricao="Troca os valores em dinheiro por •••• neste aparelho. O olho no topo faz o mesmo."
        >
          <Toggle aria-label="Ocultar valores" checked={ocultos} onChange={setOcultos} />
        </Linha>
      </Grupo>
    </div>
  )
}
