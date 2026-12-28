import { Link } from 'react-router-dom'
import { FileText, Mail, ShieldCheck } from 'lucide-react'
import { CONTATO_SUPORTE } from '@/config/contato.js'
import { Grupo, Linha } from './ui.jsx'

export function AjudaSection() {
  return (
    <div className="cfg-stack">
      <Grupo titulo="Fale com a gente">
        <Linha icone={Mail} titulo="Suporte e privacidade" descricao={CONTATO_SUPORTE}>
          <a className="profile-link" href={`mailto:${CONTATO_SUPORTE}`}>
            Enviar email
          </a>
        </Linha>
      </Grupo>
      <Grupo titulo="Documentos">
        <Linha icone={FileText} titulo="Termos de uso">
          <Link to="/termos" className="profile-link">
            Ler
          </Link>
        </Linha>
        <Linha icone={ShieldCheck} titulo="Política de privacidade" descricao="O que guardamos e com quem compartilhamos.">
          <Link to="/privacidade" className="profile-link">
            Ler
          </Link>
        </Linha>
      </Grupo>
    </div>
  )
}
