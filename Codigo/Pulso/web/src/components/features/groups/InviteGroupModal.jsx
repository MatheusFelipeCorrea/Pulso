import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Copy, Link2, RefreshCw, Share2 } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { Modal } from '@/design-system/components/overlays/Modal/Modal.jsx'
import { Pessoas } from '@/components/illustrations/desenhos/Pessoas.jsx'
import { CorpoDaJanela } from '@/components/tela/Janela.jsx'
import { buildGrupoInviteLink, formatGrupoCodigoDisplay } from '@/utils/groupInvite.js'
import { quantasPessoas } from './aparencia.js'
import { InstagramIcon, WhatsAppIcon } from './GroupSocialIcons.jsx'

/** Código, QR e atalhos para chamar gente. `onCopyCode(texto, aviso)` copia e avisa. */
export function InviteGroupModal({ open, grupo, onClose, onCopyCode, isAdmin, onRegenerateCode }) {
  const [qr, setQr] = useState({})
  const [trocando, setTrocando] = useState(false)
  const link = grupo?.codigoConvite ? buildGrupoInviteLink(grupo.codigoConvite) : ''

  useEffect(() => {
    if (!open || !link) return undefined
    let vale = true
    QRCode.toDataURL(link, { margin: 1, width: 320 })
      .then((url) => vale && setQr({ link, url }))
      .catch(() => {})
    return () => {
      vale = false
    }
  }, [open, link])

  if (!grupo) return null

  const convite = `Entra no grupo ${grupo.nome} no Pulso! Código: ${grupo.codigoConvite}\n${link}`

  const compartilhar = async () => {
    try {
      await navigator.share({ title: grupo.nome, text: `Entra no grupo ${grupo.nome} no Pulso`, url: link })
    } catch {
      // a pessoa desistiu de compartilhar
    }
  }

  const trocar = async () => {
    setTrocando(true)
    try {
      await onRegenerateCode?.()
    } finally {
      setTrocando(false)
    }
  }

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      size="lg"
      capa={{
        titulo: 'Chamar gente',
        texto: `${grupo.nome}, ${quantasPessoas(grupo.quantidadeMembros ?? grupo.membros?.length ?? 1)}`,
        cor: 'indigo',
        desenho: <Pessoas />,
      }}
    >
      <CorpoDaJanela
        rodape={
          <Button type="button" variant="outline" onClick={onClose}>
            Fechar
          </Button>
        }
      >
        <div className="com-previa">
          <div className="convite">
            {qr.link === link ? <img src={qr.url} alt="QR code pra entrar no grupo" /> : <span />}
            <p>
              Código do grupo
              <strong>{formatGrupoCodigoDisplay(grupo.codigoConvite)}</strong>
            </p>
            {isAdmin && onRegenerateCode ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                leftIcon={<RefreshCw size={16} />}
                loading={trocando}
                onClick={trocar}
              >
                Trocar o código
              </Button>
            ) : null}
          </div>
          <div className="com-previa__campos convite__jeitos">
            <p className="ds-dica">Quem tiver o código ou o link entra. Manda só pra quem você confia.</p>
            <a
              className="convite__jeito convite__jeito--whats"
              href={`https://wa.me/?text=${encodeURIComponent(convite)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon size={22} />
              Mandar no WhatsApp
            </a>
            <button
              type="button"
              className="convite__jeito convite__jeito--insta"
              onClick={() => onCopyCode?.(convite, 'Copiei o convite. Cola lá no Instagram')}
            >
              <InstagramIcon size={22} />
              Copiar pro Instagram
            </button>
            <button type="button" className="convite__jeito" onClick={() => onCopyCode?.(link, 'Link copiado')}>
              <Link2 size={22} aria-hidden="true" />
              Copiar o link
            </button>
            <button
              type="button"
              className="convite__jeito convite__jeito--calmo"
              onClick={() => onCopyCode?.(grupo.codigoConvite, 'Código copiado')}
            >
              <Copy size={22} aria-hidden="true" />
              Copiar o código
            </button>
            {typeof navigator !== 'undefined' && navigator.share ? (
              <button type="button" className="convite__jeito convite__jeito--calmo" onClick={compartilhar}>
                <Share2 size={22} aria-hidden="true" />
                Outro jeito
              </button>
            ) : null}
          </div>
        </div>
      </CorpoDaJanela>
    </Modal>
  )
}
