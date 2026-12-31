import { Check, EyeOff, Monitor, Moon, Sun } from 'lucide-react'
import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { useTheme } from '@/design-system/hooks/useTheme.js'
import { useValoresOcultos } from '@/hooks/useValoresOcultos.js'
import { Quadro } from '@/components/tela/Tela.jsx'
import { Grupo, Linha } from './ui.jsx'

const TEMAS = [
  { id: 'light', titulo: 'Claro', icone: Sun },
  { id: 'dark', titulo: 'Escuro', icone: Moon },
  { id: 'system', titulo: 'Igual ao aparelho', icone: Monitor },
]

export function AparenciaSection() {
  const { preference, setThemePreference } = useTheme()
  const [ocultos, setOcultos] = useValoresOcultos()

  return (
    <>
      <Quadro titulo="Cor da tela">
        <div className="temas" role="group" aria-label="Cor da tela">
          {TEMAS.map(({ id, titulo, icone: Icone }) => (
            <button
              key={id}
              type="button"
              aria-pressed={preference === id}
              className="tema"
              onClick={() => setThemePreference(id)}
            >
              <span className="tema__previa" data-tema={id} aria-hidden="true">
                <i />
                <i />
              </span>
              <span className="tema__nome">
                <Icone size={18} aria-hidden="true" />
                {titulo}
                {preference === id ? <Check size={18} aria-hidden="true" /> : null}
              </span>
            </button>
          ))}
        </div>
      </Quadro>
      <Grupo titulo="Gente olhando">
        <Linha
          icone={EyeOff}
          cor="indigo"
          titulo="Esconder os valores"
          descricao="Troca o dinheiro por •••• neste aparelho. O olho lá em cima faz o mesmo."
        >
          <Toggle aria-label="Esconder os valores" checked={ocultos} onChange={setOcultos} />
        </Linha>
      </Grupo>
    </>
  )
}
