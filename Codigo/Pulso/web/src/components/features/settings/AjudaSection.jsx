import { Link } from 'react-router-dom'
import { FileText, ShieldCheck } from 'lucide-react'
import { Pulsinho } from '@/components/illustrations/Pulsinho.jsx'
import { CONTATO_SUPORTE } from '@/config/contato.js'
import { Grupo, Linha } from './ui.jsx'

export function AjudaSection() {
  return (
    <>
      <section className="heroi ajuda">
        <Pulsinho humor="curioso" tamanho={110} />
        <div>
          <h2>Travou em algo?</h2>
          <p>Conta o que aconteceu. Chega pra gente em {CONTATO_SUPORTE}.</p>
          <a className="btn-heroi btn-heroi--claro" href={`mailto:${CONTATO_SUPORTE}`}>
            Falar com a gente
          </a>
        </div>
      </section>
      <Grupo titulo="Combinados">
        <Linha icone={FileText} cor="azul" titulo="Termos de uso">
          <Link to="/termos" className="link-tela" aria-label="Ler termos de uso">
            Ler
          </Link>
        </Linha>
        <Linha icone={ShieldCheck} cor="verde" titulo="Privacidade" descricao="O que eu guardo e com quem divido.">
          <Link to="/privacidade" className="link-tela" aria-label="Ler política de privacidade">
            Ler
          </Link>
        </Linha>
      </Grupo>
    </>
  )
}
