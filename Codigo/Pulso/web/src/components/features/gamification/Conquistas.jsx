import { useMemo, useState } from 'react'
import { Quadro } from '@/components/tela/Tela.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'
import { Trofeu } from '@/components/illustrations/desenhos/Trofeu.jsx'
import { CATEGORIAS, raridadeDe } from '@/utils/gamification/achievementTheme.js'
import {
  RARIDADES_FILTRO,
  STATUS_FILTRO,
  agruparPorCategoria,
  contadoresPorCategoria,
  filtrarConquistas,
  formatarData,
  percentual,
  proximasConquistas,
  subtituloDaConquista,
} from '@/utils/gamification/achievementsView.js'
import { AchievementBadge } from './AchievementBadge/AchievementBadge.jsx'

const INICIAIS = { status: 'TODAS', categoria: 'TODAS', raridade: 'TODAS', busca: '' }

const Medalha = ({ conquista: c, size }) => (
  <AchievementBadge
    nome={c.nome}
    raridade={c.raridade}
    categoria={c.categoria}
    icone={c.icone}
    desbloqueada={c.desbloqueada}
    progresso={c.progresso}
    size={size}
  />
)

function Barra({ progresso }) {
  return (
    <span className="conquista__barra" aria-hidden="true">
      <i style={{ width: `${percentual(progresso)}%` }} />
    </span>
  )
}

function QuaseLa({ catalogo, onAbrir }) {
  const itens = proximasConquistas(catalogo)
    .filter((c) => c.progresso?.alvo && Number(c.progresso.atual) > 0)
    .slice(0, 3)
  if (!itens.length) return null
  return (
    <Quadro titulo="Quase lá">
      <ul className="quase-la">
        {itens.map((c) => {
          const falta = Math.max(0, Number(c.progresso.alvo) - Number(c.progresso.atual))
          return (
            <li key={c.codigo}>
              <button type="button" onClick={() => onAbrir(c)}>
                <Medalha conquista={c} size="sm" />
                <span>
                  <strong>{c.nome}</strong>
                  {falta === 1 ? 'Falta 1' : `Faltam ${falta.toLocaleString('pt-BR')}`}
                  <Barra progresso={c.progresso} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Quadro>
  )
}

function Detalhe({ conquista: c, onClose }) {
  return (
    <Modal
      isOpen
      onClose={onClose}
      size="md"
      capa={{
        titulo: c.nome,
        texto: `${raridadeDe(c.raridade).label}, ${(CATEGORIAS[c.categoria]?.label ?? c.categoria).toLowerCase()}`,
        cor: 'roxo',
        desenho: <Trofeu />,
      }}
    >
      <CorpoDaJanela
        rodape={
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        }
      >
        <div className="conquista-aberta">
          <Medalha conquista={c} size="lg" />
          <div>
            <p>{c.descricao}</p>
            <p>
              <strong>{c.recompensaXp} XP</strong>
              {c.desbloqueada ? `. Sua desde ${formatarData(c.desbloqueadaEm)}` : ', quando você conseguir'}
            </p>
            {!c.desbloqueada && c.progresso?.alvo ? (
              <p>
                {Number(c.progresso.atual).toLocaleString('pt-BR')} de{' '}
                {Number(c.progresso.alvo).toLocaleString('pt-BR')}
                <Barra progresso={c.progresso} />
              </p>
            ) : null}
          </div>
        </div>
      </CorpoDaJanela>
    </Modal>
  )
}

/** Todas as conquistas, por assunto, com busca e filtros que valem na hora. */
export function Conquistas({ catalogo }) {
  const [filtros, setFiltros] = useState(INICIAIS)
  const [aberta, setAberta] = useState(null)
  const contadores = useMemo(() => contadoresPorCategoria(catalogo), [catalogo])
  const filtradas = useMemo(() => filtrarConquistas(catalogo, filtros), [catalogo, filtros])
  const grupos = useMemo(() => agruparPorCategoria(filtradas), [filtradas])
  const suas = catalogo.filter((c) => c.desbloqueada).length
  const mudar = (campo) => (valor) => setFiltros((f) => ({ ...f, [campo]: valor }))
  const filtrando = Object.keys(INICIAIS).some((k) => filtros[k] !== INICIAIS[k])

  return (
    <>
      <QuaseLa catalogo={catalogo} onAbrir={setAberta} />
      <Quadro titulo="Conquistas" texto={`Você tem ${suas} de ${catalogo.length}`}>
        <Chips
          aria-label="Quais conquistas"
          value={filtros.status}
          onChange={mudar('status')}
          options={STATUS_FILTRO.map((o) => ({ value: o.valor, label: o.rotulo }))}
        />
        <div className="conquistas__filtros">
          <InputSearch
            aria-label="Buscar conquista"
            placeholder="Buscar conquista"
            value={filtros.busca}
            onChange={mudar('busca')}
          />
          <Select
            aria-label="Assunto"
            value={filtros.categoria}
            onChange={mudar('categoria')}
            options={[
              { value: 'TODAS', label: 'Todo assunto' },
              ...contadores.map((c) => ({
                value: c.categoria,
                label: c.rotulo,
                trailingText: `${c.desbloqueadas} de ${c.total}`,
              })),
            ]}
          />
          <Select
            aria-label="Raridade"
            value={filtros.raridade}
            onChange={mudar('raridade')}
            options={[
              { value: 'TODAS', label: 'Toda raridade' },
              ...RARIDADES_FILTRO.map((o) => ({ value: o.valor, label: o.rotulo })),
            ]}
          />
        </div>
        {filtrando ? (
          <p className="conquistas__achou" role="status">
            {filtradas.length} {filtradas.length === 1 ? 'conquista' : 'conquistas'}
            <Button variant="ghost" size="sm" onClick={() => setFiltros(INICIAIS)}>
              Limpar filtros
            </Button>
          </p>
        ) : null}
        {grupos.map((grupo) => {
          const conta = contadores.find((c) => c.categoria === grupo.categoria)
          return (
            <section key={grupo.categoria} aria-label={grupo.rotulo}>
              <h3 className="conquistas__assunto">
                {grupo.rotulo}{' '}
                <span>
                  {conta.desbloqueadas} de {conta.total}
                </span>
              </h3>
              <ul className="conquistas">
                {grupo.itens.map((c) => (
                  <li key={c.codigo}>
                    <button type="button" onClick={() => setAberta(c)}>
                      <Medalha conquista={c} size="md" />
                      <strong>{c.nome}</strong>
                      {subtituloDaConquista(c)}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
        {grupos.length ? null : <p className="vazio-curto">Nenhuma conquista com esses filtros.</p>}
      </Quadro>
      {aberta ? <Detalhe conquista={aberta} onClose={() => setAberta(null)} /> : null}
    </>
  )
}
