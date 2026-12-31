import { Plus, X } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { IconButton } from '@/design-system/components/buttons/IconButton/IconButton.jsx'
import { Tooltip } from '@/design-system/components/data-display/Tooltip/Tooltip.jsx'
import { formatPercent } from '@/utils/formatPercent.js'
import { formatarCotacao } from '@/utils/cambio.js'
import { CurrencyFlag } from './CurrencyFlag.jsx'

const quando = (iso) => {
  const d = iso ? new Date(iso) : null
  if (!d || Number.isNaN(d.getTime())) return null
  return `Atualizei ${d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`
}

/** Moedas que a pessoa acompanha. Tocar numa leva ela para a casa de câmbio. */
export function TripMoedas({
  favoritas = [],
  catalogMap = {},
  atualizadoEm,
  semCotacao,
  escolhida,
  onEscolher,
  onTirar,
  onNova,
}) {
  return (
    <section aria-labelledby="viagens-moedas">
      <header className="moedas__topo">
        <div>
          <h2 id="viagens-moedas" className="titulo-parte">
            Suas moedas
          </h2>
          <p role={semCotacao ? 'status' : undefined}>
            {semCotacao
              ? 'Cotação indisponível no momento'
              : (quando(atualizadoEm) ?? 'Escolhe as que você quer acompanhar')}
          </p>
        </div>
        <Button variant="outline" leftIcon={<Plus size={18} />} onClick={onNova}>
          Acompanhar outra
        </Button>
      </header>
      {favoritas.length ? (
        <ul className="moedas">
          {favoritas.map((m) => {
            const nome = catalogMap[m.code]?.name ?? m.name ?? m.code
            const mudou = Number(m.pctChange)
            const ativa = escolhida === m.code
            return (
              <li key={m.code} className={`ds-card moeda${ativa ? ' moeda--ativa' : ''}`}>
                <button type="button" aria-pressed={ativa} onClick={() => onEscolher?.(m.code)}>
                  <span className="moeda__nome">
                    <CurrencyFlag code={m.code} size={34} />
                    <span>
                      {nome}
                      <small>{m.code}</small>
                    </span>
                  </span>
                  <strong>{formatarCotacao(m.bid)}</strong>
                  {Number.isFinite(mudou) ? (
                    <span className="moeda__mudou">
                      {mudou === 0
                        ? 'Igual a ontem'
                        : `${mudou > 0 ? 'Subiu' : 'Caiu'} ${formatPercent(Math.abs(mudou), 2)} hoje`}
                    </span>
                  ) : null}
                </button>
                <Tooltip content="Parar de acompanhar" bare>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    className="moeda__tirar"
                    ariaLabel={`Parar de acompanhar ${nome}`}
                    icon={<X size={17} />}
                    onClick={() => onTirar?.(m.code)}
                  />
                </Tooltip>
              </li>
            )
          })}
        </ul>
      ) : null}
    </section>
  )
}
