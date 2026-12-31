import { PulsoLogoMark } from '@/components/features/auth/PulsoBrand'

/** Aparece enquanto o pacote de uma tela baixa. */
export function CarregandoTela() {
  return (
    <div className="carregando-tela" role="status" aria-label="Carregando">
      <PulsoLogoMark size={56} />
    </div>
  )
}
