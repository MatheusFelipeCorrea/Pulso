import { useState } from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import { useToast } from '@/design-system/components'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Espera, Grupo, Linha } from '@/components/features/settings/ui.jsx'
import { useCarregar } from '@/hooks/useCarregar.js'
import * as perfilService from '@/services/perfilService.js'
import { mensagemDeErro } from '@/utils/modoUso.js'

const DE_INICIO = 4

const quando = (valor) =>
  new Date(valor).toLocaleString('pt-BR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

const nomear = (s) => [s.navegador, s.sistema].filter(Boolean).join(' no ') || 'Aparelho que não reconheci'

export function SessionsCard() {
  const toast = useToast()
  const { dados: sessoes, erro, carregar } = useCarregar(perfilService.listarSessoes, 'Não consegui ver os aparelhos.')
  const [ocupado, setOcupado] = useState(null)
  const [todos, setTodos] = useState(false)

  if (!sessoes) return <Espera erro={erro} onRetry={carregar} />

  const encerrar = async (chave, acao, sucesso) => {
    setOcupado(chave)
    try {
      await acao()
      toast.success(sucesso)
    } catch (falha) {
      toast.error(mensagemDeErro(falha))
    }
    await carregar()
    setOcupado(null)
  }

  const lista = [...sessoes].sort((a, b) => Number(b.atual) - Number(a.atual))
  const outras = lista.filter((s) => !s.atual)

  return (
    <Grupo titulo="Onde sua conta tá aberta" texto="Se algum não for seu, sai dele e troca a senha.">
      {(todos ? lista : lista.slice(0, DE_INICIO)).map((s) => (
        <Linha
          key={s.id}
          icone={s.movel ? Smartphone : Monitor}
          cor={s.atual ? 'verde' : 'indigo'}
          titulo={nomear(s)}
          descricao={[s.atual ? 'Este aparelho, agora' : quando(s.ultimoAcesso), s.ip && `IP ${s.ip}`]
            .filter(Boolean)
            .join('. ')}
        >
          {s.atual ? null : (
            <Button
              variant="secondary"
              size="sm"
              loading={ocupado === s.id}
              disabled={Boolean(ocupado)}
              aria-label={`Sair de ${nomear(s)}`}
              onClick={() => encerrar(s.id, () => perfilService.encerrarSessao(s.id), 'Saí desse aparelho')}
            >
              Sair
            </Button>
          )}
        </Linha>
      ))}
      {!todos && lista.length > DE_INICIO ? (
        <div>
          <Button variant="ghost" size="sm" onClick={() => setTodos(true)}>
            Ver mais {lista.length - DE_INICIO}
          </Button>
        </div>
      ) : null}
      {outras.length ? (
        <div className="ajustes-salvar">
          <p className="ds-dica">Pode levar até 15 minutos pra fechar por lá.</p>
          <Button
            variant="outline"
            loading={ocupado === 'todas'}
            disabled={Boolean(ocupado)}
            onClick={() => encerrar('todas', perfilService.encerrarOutrasSessoes, 'Saí de todos os outros')}
          >
            Sair de todos os outros
          </Button>
        </div>
      ) : null}
    </Grupo>
  )
}
