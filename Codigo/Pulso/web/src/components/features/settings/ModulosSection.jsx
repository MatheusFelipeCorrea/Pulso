import { Toggle } from '@/design-system/components/forms/Toggle/Toggle.jsx'
import { SIDEBAR_NAV } from '@/config/sidebarNavigation.js'
import { useModulosEscondidos } from '@/hooks/useModulosEscondidos.js'
import { useAppSelector } from '@/store/hooks'
import { filterSidebarNavForUser } from '@/utils/transportUtils.js'
import { Grupo, Linha } from './ui.jsx'

export function ModulosSection() {
  const user = useAppSelector((state) => state.auth.user)
  const [escondidos, mostrar] = useModulosEscondidos()

  return (
    <>
      <p className="ds-dica">
        O que você desligar some do menu neste aparelho. Nada é apagado, e dá pra ligar de novo quando quiser.
      </p>
      {filterSidebarNavForUser(SIDEBAR_NAV, user)
        .filter((grupo) => grupo.children)
        .map((grupo) => (
          <Grupo key={grupo.id} titulo={grupo.label}>
            {grupo.children.map(({ id, label, icon }) => (
              <Linha key={id} icone={icon} cor={grupo.cor} titulo={label}>
                <Toggle
                  aria-label={`${label} no menu`}
                  checked={!escondidos.includes(id)}
                  onChange={(visivel) => mostrar(id, visivel)}
                />
              </Linha>
            ))}
          </Grupo>
        ))}
    </>
  )
}
