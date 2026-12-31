import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Ticket } from 'lucide-react'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { getResourceConfig } from '@/components/tela/recursos.js'
import { useCarregar } from '@/hooks/useCarregar.js'
import { useAtualizarUsuario } from '@/hooks/useAtualizarUsuario.js'
import * as perfilService from '@/services/perfilService.js'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { MODOS_USO, camposDeReceita, mensagemDeErro } from '@/utils/modoUso.js'
import { Espera, Grupo, Linha } from './ui.jsx'

const RECURSO = { valorSalario: 'DINHEIRO', valorVa: 'VA', valorVr: 'VR', valorVt: 'VT' }

const diaInvalido = (dia) => !(Number.isInteger(Number(dia)) && Number(dia) >= 1 && Number(dia) <= 31)

export function ReceitasSection() {
  const toast = useToast()
  const atualizarUsuario = useAtualizarUsuario()
  const { dados, setDados, erro, carregar } = useCarregar(
    perfilService.obterReceitas,
    'Não consegui abrir o que entra.'
  )
  const [salvando, setSalvando] = useState(false)

  if (!dados) return <Espera erro={erro} onRetry={carregar} />

  const campos = camposDeReceita(dados.modoUso, dados.vtHabilitado)
  const temVt = campos.some((campo) => campo.valor === 'valorVt')
  const invalido = campos.some(({ dia }) => diaInvalido(dados[dia]))
  const total = campos.reduce((soma, { valor }) => soma + (Number(dados[valor]) || 0), 0)
  const mudar = (campo, valor) => setDados((atual) => ({ ...atual, [campo]: valor }))

  const salvar = async (event) => {
    event.preventDefault()
    if (invalido) return
    setSalvando(true)
    try {
      const corpo = Object.fromEntries(
        campos.flatMap(({ valor, dia }) => [
          [valor, Number(dados[valor])],
          [dia, Number(dados[dia])],
        ])
      )
      // campo vazio (zero) apaga o valor padrão da passagem
      if (temVt) corpo.valorPadraoPassagem = Number(dados.valorPadraoPassagem) || null
      setDados(await perfilService.atualizarReceitas(corpo))
      await atualizarUsuario()
      toast.success('Salvo. O calendário já usa os valores novos')
    } catch (falha) {
      toast.error(mensagemDeErro(falha))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form className="tela" onSubmit={salvar} noValidate>
      <section className="heroi">
        <p className="heroi__apoio">Entra por mês</p>
        <strong className="heroi__valor">{formatCurrency(total)}</strong>
        <p className="heroi__apoio">
          {MODOS_USO.find((modo) => modo.value === dados.modoUso)?.label}.{' '}
          <Link to="/profile">Mudar como eu trabalho</Link>
        </p>
      </section>
      <div className="entradas">
        {campos.map(({ valor, dia, label }) => {
          const { icon: Icone, cor } = getResourceConfig(RECURSO[valor])
          return (
            <fieldset key={valor} className="ds-card entrada">
              <legend className="sr-only">{label}</legend>
              <div className="entrada__nome" aria-hidden="true">
                <Tile cor={cor}>
                  <Icone size={19} />
                </Tile>
                {label}
              </div>
              <InputMoney
                label="Quanto"
                aria-label={`Quanto: ${label}`}
                value={dados[valor]}
                onChange={(novo) => mudar(valor, novo)}
              />
              <InputText
                label="Cai todo dia"
                type="number"
                min={1}
                max={31}
                aria-label={`Dia do recebimento: ${label}`}
                value={dados[dia]}
                onChange={(event) => mudar(dia, event.target.value)}
                error={diaInvalido(dados[dia]) ? 'O dia vai de 1 a 31.' : undefined}
              />
            </fieldset>
          )
        })}
      </div>
      {temVt ? (
        <Grupo>
          <Linha
            icone={Ticket}
            cor="azul"
            titulo="Valor da passagem"
            descricao="Já vem preenchido quando você usa o vale."
          >
            <InputMoney
              className="ajuste__valor"
              aria-label="Valor padrão da passagem"
              value={dados.valorPadraoPassagem ?? 0}
              onChange={(novo) => mudar('valorPadraoPassagem', novo)}
            />
          </Linha>
        </Grupo>
      ) : null}
      <div className="ajustes-salvar">
        <Button type="submit" loading={salvando} disabled={invalido}>
          Salvar alterações
        </Button>
      </div>
    </form>
  )
}
