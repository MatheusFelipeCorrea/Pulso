import { ArrowDownLeft, ArrowUpRight, Check, Undo2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Linha } from '@/components/tela/Linha.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { formatCurrency } from '@/design-system/utils/formatCurrency.js'
import { previasPendentes, ROTULO_RECURSO, ROTULO_STATUS } from '@/utils/chatbotUtils.js'
import { Situacao } from './Situacao.jsx'

/**
 * Prévia do que vai ser anotado: nada é gravado até a pessoa confirmar (RN-180).
 * Os valores vêm do servidor; a tela só manda "confirmar", nunca os números.
 */
export function TransactionPreviewCard({ mensagem, ocupado, desfazivel, onConfirmar, onDescartar, onDesfazer }) {
  const previas = mensagem.metadados?.previas ?? []
  const pendentes = previasPendentes(mensagem.metadados)
  const podeConfirmar = pendentes.some((p) => !p.aviso || p.categoriaNome)

  return (
    <div className="chat-cartao" role="group" aria-label="Prévia de lançamento">
      <ul>
        {previas.map((previa) => {
          const entra = previa.tipo === 'RECEITA'
          const fora = previa.status === 'DESCARTADA' || previa.status === 'DESFEITA'
          return (
            <Linha
              key={previa.id}
              as="li"
              className={fora ? 'chat-fora' : undefined}
              icone={
                <Tile cor={entra ? 'verde' : 'rosa'}>
                  {entra ? <ArrowUpRight size={19} /> : <ArrowDownLeft size={19} />}
                </Tile>
              }
              nome={previa.descricao}
              apoio={
                <>
                  {[
                    previa.categoriaNome ?? 'Sem categoria',
                    ROTULO_RECURSO[previa.recurso] ?? previa.recurso,
                    previa.data && format(parseISO(previa.data), "d 'de' MMMM", { locale: ptBR }),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  {previa.aviso ? <span className="chat-aviso">{previa.aviso}</span> : null}
                  <Situacao status={previa.status}>{ROTULO_STATUS[previa.status] ?? previa.status}</Situacao>
                </>
              }
              valor={`${entra ? '+' : '-'} ${formatCurrency(previa.valor)}`}
              tom={entra ? 'entrou' : undefined}
            />
          )
        })}
      </ul>
      {pendentes.length ? (
        <div className="chat-cartao__acoes">
          <Button
            leftIcon={<Check size={18} />}
            onClick={() => onConfirmar(mensagem)}
            loading={ocupado}
            disabled={!podeConfirmar}
          >
            {pendentes.length > 1 ? `Confirmar ${pendentes.length}` : 'Confirmar'}
          </Button>
          <Button variant="outline" onClick={() => onDescartar(mensagem)} disabled={ocupado}>
            Descartar
          </Button>
        </div>
      ) : null}
      {desfazivel ? (
        <div className="chat-cartao__acoes">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Undo2 size={17} />}
            onClick={() => onDesfazer(mensagem)}
            loading={ocupado}
          >
            Desfazer
          </Button>
          <span className="ds-dica">Dá pra desfazer por 24 horas.</span>
        </div>
      ) : null}
    </div>
  )
}
