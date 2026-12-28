import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bus, CreditCard, Ticket, UtensilsCrossed, Wallet } from 'lucide-react'
import { InputMoney } from '@/design-system/components/inputs/InputMoney/InputMoney.jsx'
import { InputText } from '@/design-system/components/inputs/InputText/InputText.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Spinner, useToast } from '@/design-system/components'
import { useCarregar } from '@/hooks/useCarregar.js'
import { useAtualizarUsuario } from '@/hooks/useAtualizarUsuario.js'
import * as perfilService from '@/services/perfilService.js'
import { MODOS_USO, camposDeReceita, mensagemDeErro } from '@/utils/modoUso.js'
import { Aviso, Grupo, Linha } from './ui.jsx'

const ICONES = { valorSalario: Wallet, valorVa: UtensilsCrossed, valorVr: CreditCard, valorVt: Bus }

const diaInvalido = (dia) => !(Number.isInteger(Number(dia)) && Number(dia) >= 1 && Number(dia) <= 31)

export function ReceitasSection() {
  const toast = useToast()
  const atualizarUsuario = useAtualizarUsuario()
  const { dados, setDados, erro, carregar } = useCarregar(perfilService.obterReceitas, 'Não foi possível carregar as receitas.')
  const [salvando, setSalvando] = useState(false)

  if (!dados) return erro ? <Aviso erro={erro} onRetry={carregar} /> : <Spinner />

  const campos = camposDeReceita(dados.modoUso, dados.vtHabilitado)
  const temVt = campos.some((campo) => campo.valor === 'valorVt')
  const invalido = campos.some(({ dia }) => diaInvalido(dados[dia]))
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
      toast.success('Receitas salvas. O calendário já considera os novos valores.')
    } catch (falha) {
      toast.error(mensagemDeErro(falha))
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form className="cfg-stack" onSubmit={salvar} noValidate>
      <p className="profile-hint">
        Modo de uso: <strong>{MODOS_USO.find((modo) => modo.value === dados.modoUso)?.label}</strong> ·{' '}
        <Link to="/profile" className="profile-link">
          alterar no perfil
        </Link>
      </p>
      <div className="cfg-tiles">
        {campos.map(({ valor, dia, label }) => {
          const Icone = ICONES[valor]
          return (
            <fieldset key={valor} className="cfg-tile">
              <legend className="cfg-sr">{label}</legend>
              <div className="cfg-tile__title">
                <span className="cfg-row__icon" aria-hidden="true">
                  <Icone size={18} />
                </span>
                <strong>{label}</strong>
              </div>
              <InputMoney label="Valor" value={dados[valor]} onChange={(novo) => mudar(valor, novo)} />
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
        <Grupo titulo="Vale Transporte">
          <Linha icone={Ticket} titulo="Valor da passagem" descricao="Já vem preenchido quando você registra o uso do VT.">
            <InputMoney
              aria-label="Valor padrão da passagem"
              value={dados.valorPadraoPassagem ?? 0}
              onChange={(novo) => mudar('valorPadraoPassagem', novo)}
            />
          </Linha>
        </Grupo>
      ) : null}
      <div className="cfg-actions">
        <Button type="submit" loading={salvando} disabled={invalido}>
          Salvar alterações
        </Button>
      </div>
    </form>
  )
}
