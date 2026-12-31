import { useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { FOTO_ACEITA, recusarFoto } from '@/utils/imagemEscolhida.js'
import { Pergunta } from './Janela.jsx'

/**
 * Botões para pôr ou tirar uma foto. A prévia fica com quem usa.
 * @param {boolean} temFoto - já existe foto escolhida ou salva
 */
export function EscolherFoto({
  titulo = 'Foto',
  dica,
  temFoto,
  onEscolher,
  onTirar,
  disabled,
  erro: erroDeFora,
  children,
}) {
  const campo = useRef(null)
  const [erro, setErro] = useState('')
  return (
    <Pergunta titulo={titulo} dica={dica} erro={erro || erroDeFora}>
      <div className="escolher-foto">
        <Button
          type="button"
          variant="secondary"
          leftIcon={<ImagePlus size={18} />}
          disabled={disabled}
          onClick={() => campo.current?.click()}
        >
          {temFoto ? 'Trocar foto' : 'Escolher foto'}
        </Button>
        {children}
        {temFoto && onTirar ? (
          <Button
            type="button"
            variant="ghost"
            leftIcon={<X size={18} />}
            disabled={disabled}
            onClick={() => {
              setErro('')
              onTirar()
            }}
          >
            Tirar foto
          </Button>
        ) : null}
        <input
          ref={campo}
          type="file"
          accept={FOTO_ACEITA}
          hidden
          data-testid="campo-foto"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            const motivo = recusarFoto(file)
            setErro(motivo ?? '')
            if (!motivo) onEscolher?.(file)
          }}
        />
      </div>
    </Pergunta>
  )
}
