import { useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { ProgressBar } from '@/design-system/components/data-display/ProgressBar/ProgressBar.jsx'
import { AchievementBadge } from './AchievementBadge/AchievementBadge.jsx'
import { AchievementCard } from './AchievementCard/AchievementCard.jsx'
import { CATEGORIAS, raridadeDe } from '@/utils/gamification/achievementTheme.js'
import {
  RARIDADES_FILTRO,
  STATUS_FILTRO,
  agruparPorCategoria,
  contadoresPorCategoria,
  filtrarConquistas,
  formatarData,
  percentual,
} from '@/utils/gamification/achievementsView.js'
import { Trofeu } from '@/components/illustrations/desenhos/Trofeu.jsx'

const FILTROS_INICIAIS = { status: 'TODAS', categoria: 'TODAS', raridade: 'TODAS', busca: '' }

function Detalhe({ conquista, onVoltar, voltarRotulo }) {
  const pct = percentual(conquista.progresso)
  return (
    <div className="ach-detalhe">
      <button type="button" className="ach-botao-texto" onClick={onVoltar}>
        <ArrowLeft size={14} aria-hidden="true" /> {voltarRotulo}
      </button>
      <div className="ach-detalhe__corpo">
        <AchievementBadge
          nome={conquista.nome}
          raridade={conquista.raridade}
          categoria={conquista.categoria}
          icone={conquista.icone}
          desbloqueada={conquista.desbloqueada}
          progresso={conquista.progresso}
          size="lg"
        />
        <div className="ach-detalhe__texto">
          <h3>{conquista.nome}</h3>
          <p className="ach-detalhe__meta">
            {raridadeDe(conquista.raridade).label} · {CATEGORIAS[conquista.categoria]?.label ?? conquista.categoria}
          </p>
          <p>{conquista.descricao}</p>
          <dl className="ach-detalhe__dados">
            <div>
              <dt>Recompensa</dt>
              <dd>+{conquista.recompensaXp} XP</dd>
            </div>
            <div>
              <dt>Situação</dt>
              <dd>
                {conquista.desbloqueada ? `Desbloqueada em ${formatarData(conquista.desbloqueadaEm)}` : 'Bloqueada'}
              </dd>
            </div>
          </dl>
          {!conquista.desbloqueada && conquista.progresso ? (
            <ProgressBar
              id={`conquista-${conquista.codigo}`}
              value={pct}
              max={100}
              size="md"
              label={`Progresso: ${Number(conquista.progresso.atual)} de ${Number(conquista.progresso.alvo)}`}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}

/**
 * "Ver todas": catálogo agrupado por categoria, com filtros (status, categoria, raridade), busca,
 * contador por categoria e detalhe ao clicar. `codigoInicial` abre direto no detalhe de uma conquista.
 */
export function AllAchievementsModal({ isOpen, onClose, catalogo = [], codigoInicial = null }) {
  if (!isOpen) return null
  // remonta ao abrir, para os filtros e o detalhe sempre começarem do zero
  return (
    <ConteudoDoModal
      key={codigoInicial ?? 'todas'}
      onClose={onClose}
      catalogo={catalogo}
      codigoInicial={codigoInicial}
    />
  )
}

function ConteudoDoModal({ onClose, catalogo, codigoInicial }) {
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS)
  const [codigo, setCodigo] = useState(codigoInicial)

  const selecionada = catalogo.find((c) => c.codigo === codigo) ?? null
  const contadores = useMemo(() => contadoresPorCategoria(catalogo), [catalogo])
  const filtradas = useMemo(() => filtrarConquistas(catalogo, filtros), [catalogo, filtros])
  const grupos = useMemo(() => agruparPorCategoria(filtradas), [filtradas])
  const total = catalogo.length
  const desbloqueadas = catalogo.filter((c) => c.desbloqueada).length

  // const mudar = (campo) => (e) => setFiltros((f) => ({ ...f, [campo]: e.target.value }))
  const mudar = (campo) => (valor) => setFiltros((f) => ({ ...f, [campo]: valor }))
  const opcoesStatus = STATUS_FILTRO.map((o) => ({ value: o.valor, label: o.rotulo }))
  const opcoesCategoria = [
    { value: 'TODAS', label: 'Todas' },
    ...contadores.map((c) => ({
      value: c.categoria,
      label: c.rotulo,
      trailingText: `${c.desbloqueadas}/${c.total}`,
    })),
  ]
  const opcoesRaridade = [
    { value: 'TODAS', label: 'Todas' },
    ...RARIDADES_FILTRO.map((o) => ({ value: o.valor, label: o.rotulo })),
  ]
  const limpar = () => setFiltros(FILTROS_INICIAIS)
  const filtrando = JSON.stringify(filtros) !== JSON.stringify(FILTROS_INICIAIS)

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="2xl"
      className="ach-modal"
      capa={{
        titulo: 'Todas as conquistas',
        texto: `${desbloqueadas} de ${total} desbloqueadas`,
        cor: 'roxo',
        desenho: <Trofeu />,
      }}
    >
      <div className="ach-modal__corpo" aria-label="Conquistas" role="region">
        {selecionada ? (
          <Detalhe
            conquista={selecionada}
            onVoltar={() => setCodigo(null)}
            voltarRotulo={codigoInicial ? 'Ver todas as conquistas' : 'Voltar à lista'}
          />
        ) : (
          <>
            <div className="ach-filtros">
              <InputSearch
                className="ach-filtros__busca"
                label="Buscar"
                placeholder="Buscar conquista"
                value={filtros.busca}
                onChange={mudar('busca')}
              />
              <Select label="Status" options={opcoesStatus} value={filtros.status} onChange={mudar('status')} />
              <Select
                label="Categoria"
                options={opcoesCategoria}
                value={filtros.categoria}
                onChange={mudar('categoria')}
              />
              <Select label="Raridade" options={opcoesRaridade} value={filtros.raridade} onChange={mudar('raridade')} />
            </div>

            <p className="ach-modal__resultado" role="status">
              {filtradas.length} {filtradas.length === 1 ? 'conquista' : 'conquistas'}
              {filtrando ? (
                <>
                  {' '}
                  ·{' '}
                  <button type="button" className="ach-link" onClick={limpar}>
                    Limpar filtros
                  </button>
                </>
              ) : null}
            </p>

            {grupos.length ? (
              grupos.map((grupo) => {
                const contador = contadores.find((c) => c.categoria === grupo.categoria)
                return (
                  <section key={grupo.categoria} className="ach-grupo" aria-label={grupo.rotulo}>
                    <h3 className="ach-grupo__titulo">
                      {grupo.rotulo}{' '}
                      <span>
                        {contador.desbloqueadas}/{contador.total}
                      </span>
                    </h3>
                    <ul className="ach-grupo__grade">
                      {grupo.itens.map((c) => (
                        <li key={c.codigo}>
                          <AchievementCard conquista={c} onClick={setCodigo} />
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              })
            ) : (
              <p className="ach-modal__vazio">Nenhuma conquista encontrada com esses filtros.</p>
            )}
          </>
        )}
      </div>
    </Modal>
  )
}
