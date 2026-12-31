import { ExternalLink, PlayCircle, Search } from 'lucide-react'

function Conteudo({ url, titulo, apoio, children }) {
  return (
    <li>
      <a className="chat-video" href={url} target="_blank" rel="noopener noreferrer">
        <span className="chat-video__capa" aria-hidden="true">
          {children}
        </span>
        <span className="chat-video__texto">
          <strong>{titulo}</strong>
          {apoio}
        </span>
        <ExternalLink size={17} aria-label="Abre em outra aba" />
      </a>
    </li>
  )
}

/** Vídeos sobre dinheiro, só quando a pessoa pede. */
export function VideoSuggestions({ videos = [], links = [] }) {
  if (!videos.length && !links.length) return null
  return (
    <div className="chat-cartao" role="group" aria-label="Conteúdos sugeridos">
      <ul>
        {videos.map((video) => (
          <Conteudo key={video.url} url={video.url} titulo={video.titulo} apoio={video.canal}>
            {video.miniatura ? (
              <img src={video.miniatura} alt="" loading="lazy" referrerPolicy="no-referrer" />
            ) : (
              <PlayCircle size={26} />
            )}
          </Conteudo>
        ))}
        {links.map((link) => (
          <Conteudo key={link.url} url={link.url} titulo="Buscar no YouTube" apoio={link.tema}>
            <Search size={22} />
          </Conteudo>
        ))}
      </ul>
    </div>
  )
}
