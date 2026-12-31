import { useEffect, useMemo, useState } from 'react'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Chips } from '@/design-system/components/navigation/Chips/Chips.jsx'
import { CorpoDaJanela, Pergunta } from '@/components/tela/Janela.jsx'
import * as calendarService from '@/services/calendarService.js'
import { CalendarioRepete } from '@/components/illustrations/desenhos/CalendarioRepete.jsx'

export function GoogleResyncModal({ open, onClose, pendentes = { futuros: 0, todos: 0 }, onSynced }) {
  const [escopo, setEscopo] = useState('futuros')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sincroniza estado no efeito; reescrever pode mudar o comportamento
    setEscopo(pendentes.futuros > 0 ? 'futuros' : 'todos')
  }, [open, pendentes.futuros])

  const totalSelecionado = useMemo(() => {
    if (escopo === 'todos') return pendentes.todos ?? 0
    return pendentes.futuros ?? 0
  }, [escopo, pendentes])

  const handleSync = async () => {
    setSubmitting(true)
    try {
      const resultado = await calendarService.sincronizarPendentesGoogle(escopo)
      onSynced?.(resultado)
      onClose()
    } catch (err) {
      onSynced?.(null, err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="md"
      capa={{
        titulo: 'Mandar os lembretes de antes?',
        texto: 'Eles nasceram antes de você conectar o Google.',
        cor: 'azul',
        desenho: <CalendarioRepete />,
      }}
    >
      <CorpoDaJanela
        rodape={
          <>
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Agora não
            </Button>
            <Button onClick={handleSync} loading={submitting} disabled={totalSelecionado === 0}>
              Enviar {totalSelecionado}
            </Button>
          </>
        }
      >
        <Pergunta titulo="Quais eu mando?">
          <Chips
            aria-label="Quais lembretes enviar"
            value={escopo}
            onChange={setEscopo}
            options={[
              pendentes.futuros > 0 ? { value: 'futuros', label: `Só os que vão vencer (${pendentes.futuros})` } : null,
              (pendentes.todos ?? 0) > (pendentes.futuros ?? 0)
                ? { value: 'todos', label: `Todos, até os vencidos (${pendentes.todos})` }
                : null,
            ].filter(Boolean)}
          />
        </Pergunta>
      </CorpoDaJanela>
    </Modal>
  )
}
