import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Select } from '@/design-system/components/selects/Select/Select.jsx'

const OPCOES = [
  { value: 'a', label: 'Opção A' },
  { value: 'b', label: 'Opção B' },
]

describe('Select dentro de Modal', () => {
  it('Esc fecha só o Select aberto e o próximo Esc fecha o modal', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(
      <Modal isOpen onClose={onClose}>
        <Select label="Meta" options={OPCOES} onChange={() => {}} />
      </Modal>
    )

    const gatilho = screen.getByRole('button', { name: /^Meta/ })
    await user.click(gatilho)
    expect(gatilho).toHaveAttribute('aria-expanded', 'true')

    await user.keyboard('{Escape}')
    expect(gatilho).toHaveAttribute('aria-expanded', 'false')
    expect(onClose).not.toHaveBeenCalled()

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
