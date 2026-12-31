import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { DatePicker } from '@/design-system/components/pickers/DatePicker/DatePicker.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { Skeleton } from '@/design-system/components/feedback/Skeleton/Skeleton.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { Pergunta } from '@/components/tela/Janela.jsx'
import * as metaService from '@/services/metaService.js'
import { inferirTipoMeta } from '@/utils/goalBalanceUtils.js'
import { GoalIcon } from './goalIcons.jsx'

const NOVA = 'nova'

/** Metas que ainda recebem dinheiro, buscadas quando a janela abre. */
// eslint-disable-next-line react-refresh/only-export-components -- usado junto do componente
export function useMetasAtivas(aberta) {
  const [metas, setMetas] = useState(null)
  const [tentativa, setTentativa] = useState(0)
  useEffect(() => {
    if (!aberta) return undefined
    const controller = new AbortController()
    metaService
      .buscarMetas({ status: 'ATIVA', limite: 50, pagina: 1 }, { signal: controller.signal })
      .then((r) => setMetas(r.metas ?? []))
      .catch(() => {
        if (controller.signal.aborted) return
        setMetas({
          falhou: true,
          tentar: () => {
            setMetas(null)
            setTentativa((n) => n + 1)
          },
        })
      })
    return () => controller.abort()
  }, [aberta, tentativa])
  return metas
}

// eslint-disable-next-line react-refresh/only-export-components -- estado inicial do componente
export const semVinculo = (nome = '', valorAlvo = 0) => ({ metaId: null, nova: { nome, valorAlvo, prazo: null } })

/** O que falta para o vínculo valer, ou null. */
// eslint-disable-next-line react-refresh/only-export-components -- usado junto do componente
export function faltaNoVinculo({ metaId, nova }) {
  if (!metaId) return 'Escolhe uma meta ou cria uma nova.'
  if (metaId !== NOVA) return null
  if (!(nova.valorAlvo > 0)) return 'Diz quanto você quer juntar na meta nova.'
  return nova.prazo ? null : 'Escolhe até quando você quer juntar.'
}

/** Pedaço do pedido para a API: uma meta que existe ou uma nova. */
// eslint-disable-next-line react-refresh/only-export-components -- usado junto do componente
export function vinculoParaApi({ metaId, nova }, nomePadrao) {
  if (metaId !== NOVA) return { metaId }
  const prazo = nova.prazo.toISOString()
  return {
    criarMeta: {
      nome: nova.nome.trim() || nomePadrao,
      valorAlvo: nova.valorAlvo,
      prazo,
      tipo: inferirTipoMeta(prazo),
    },
  }
}

/** Lista das metas para tocar numa, com "Criar uma nova" no fim. */
export function VincularMeta({ metas, valor, onChange, comNova = true, titulo = 'Qual meta?' }) {
  const { metaId, nova } = valor
  const mudarNova = (campos) => onChange({ ...valor, nova: { ...nova, ...campos } })
  return (
    <>
      <Pergunta titulo={titulo}>
        {metas === null ? (
          <Skeleton variant="card" height={120} />
        ) : metas.falhou ? (
          <div className="vazio-curto" role="alert">
            <p>Não consegui buscar suas metas.</p>
            <Button variant="secondary" size="sm" onClick={metas.tentar}>
              Tentar de novo
            </Button>
          </div>
        ) : (
          <div className="vincular" role="group" aria-label="Metas">
            {metas.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={metaId === m.id}
                onClick={() => onChange({ ...valor, metaId: m.id })}
              >
                <GoalIcon nome={m.nome} id={m.id} />
                <span>
                  {m.nome}
                  <small>
                    {formatCurrency(Number(m.valorAtual))} de {formatCurrency(Number(m.valorAlvo))}
                  </small>
                </span>
              </button>
            ))}
            {comNova ? (
              <button type="button" aria-pressed={metaId === NOVA} onClick={() => onChange({ ...valor, metaId: NOVA })}>
                <Tile cor="roxo">
                  <Plus size={19} />
                </Tile>
                <span>
                  Criar uma nova
                  <small>Com nome, valor e prazo</small>
                </span>
              </button>
            ) : metas.length ? null : (
              <p className="vazio-curto">Você ainda não tem meta ativa.</p>
            )}
          </div>
        )}
      </Pergunta>
      {metaId === NOVA ? (
        <>
          <InputText
            label="Nome da meta"
            value={nova.nome}
            maxLength={100}
            onChange={(e) => mudarNova({ nome: e.target.value })}
          />
          <div className="janela__dupla">
            <InputMoney
              label="Quanto juntar"
              value={nova.valorAlvo}
              onChange={(valorAlvo) => mudarNova({ valorAlvo })}
            />
            <DatePicker
              label="Até quando"
              value={nova.prazo}
              onChange={(prazo) => mudarNova({ prazo })}
              minDate={new Date()}
              placeholder="Escolher o dia"
            />
          </div>
        </>
      ) : null}
    </>
  )
}
