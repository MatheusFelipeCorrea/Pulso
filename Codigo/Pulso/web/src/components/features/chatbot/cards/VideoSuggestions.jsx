import { ExternalLink, PlayCircle, Search } from 'lucide-react'

/** Conteúdos de educação financeira (só aparecem quando o usuário pede). Abrem em nova aba. */
export function VideoSuggestions({ videos = [], links = [] }) {
  if (!videos.length && !links.length) return null
  return (
    <div className="chat-card" aria-label="Conteúdos sugeridos">
      <ul className="chat-videos">
        {videos.map((video) => (
          <li key={video.url}>
            <a className="chat-video" href={video.url} target="_blank" rel="noopener noreferrer">
              {video.miniatura ? (
                <img className="chat-video__thumb" src={video.miniatura} alt="" loading="lazy" referrerPolicy="no-referrer" />
              ) : (
                <span className="chat-video__thumb chat-video__thumb--empty" aria-hidden>
                  <PlayCircle size={28} />
                </span>
              )}
              <span className="chat-video__text">
                <strong>{video.titulo}</strong>
                <span className="chat-muted">{video.canal}</span>
              </span>
              <ExternalLink size={16} aria-hidden />
            </a>
          </li>
        ))}
        {links.map((link) => (
          <li key={link.url}>
            <a className="chat-video chat-video--search" href={link.url} target="_blank" rel="noopener noreferrer">
              <span className="chat-video__thumb chat-video__thumb--empty" aria-hidden>
                <Search size={22} />
              </span>
              <span className="chat-video__text">
                <strong>Buscar no YouTube</strong>
                <span className="chat-muted">{link.tema}</span>
              </span>
              <ExternalLink size={16} aria-hidden />
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
