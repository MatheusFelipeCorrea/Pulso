import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { buscarSecoes, GRUPOS, SECOES } from '@/components/features/settings/secoes.js'
import { Tela } from '@/components/tela/Tela.jsx'
import { Tile } from '@/design-system/components/data-display/Tile/Tile.jsx'
import { InputSearch } from '@/design-system/components/inputs/InputSearch/InputSearch.jsx'

function Cartoes({ secoes }) {
  return (
    <ul className="cfg-cartoes">
      {secoes.map(({ id, titulo, resumo, icone: Icone, cor, para }) => (
        <li key={id}>
          <Link to={para ?? `/settings/${id}`} className="ds-card cfg-cartao">
            <Tile cor={cor} estilo="cheio" tamanho={46}>
              <Icone size={21} />
            </Tile>
            <ChevronRight size={20} aria-hidden="true" />
            <strong>{titulo}</strong>
            <span>{resumo}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Configurações: um cartão por assunto, e cada assunto com o próprio endereço. */
export default function SettingsPage() {
  const { secao } = useParams()
  const [busca, setBusca] = useState('')
  const atual = SECOES.find((item) => item.id === secao)

  if (secao && !atual) return <Navigate to="/settings" replace />
  if (atual?.para) return <Navigate to={atual.para} replace />

  if (atual) {
    const { Conteudo } = atual
    return (
      <div className="tela">
        <Link to="/settings" className="voltar">
          <ArrowLeft size={18} aria-hidden="true" />
          Configurações
        </Link>
        <h1 className="cfg-titulo">{atual.titulo}</h1>
        <div className="cfg-assunto">
          <Conteudo key={atual.id} />
        </div>
      </div>
    )
  }

  const achadas = busca.trim() ? buscarSecoes(busca) : null
  return (
    <Tela
      titulo="Configurações"
      acoes={
        <InputSearch
          aria-label="Buscar nas configurações"
          placeholder="Buscar: senha, tema, vale"
          value={busca}
          onChange={setBusca}
        />
      }
    >
      {achadas ? (
        <>
          <p className="sr-only" role="status">
            {achadas.length === 1 ? '1 assunto' : `${achadas.length} assuntos`}
          </p>
          {achadas.length ? <Cartoes secoes={achadas} /> : <p className="vazio-curto">Não achei nada com esse nome.</p>}
        </>
      ) : (
        GRUPOS.map((grupo) => (
          <section key={grupo}>
            <h2 className="titulo-parte">{grupo}</h2>
            <Cartoes secoes={SECOES.filter((s) => s.grupo === grupo)} />
          </section>
        ))
      )}
    </Tela>
  )
}
