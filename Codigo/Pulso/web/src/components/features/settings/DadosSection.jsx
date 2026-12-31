import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Download } from 'lucide-react'
import { DangerZone } from '@/components/features/profile/DangerZone.jsx'
import { useCarregar } from '@/hooks/useCarregar.js'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components'
import * as perfilService from '@/services/perfilService.js'
import { Espera, Grupo, Linha } from './ui.jsx'

export function DadosSection() {
  const toast = useToast()
  const { dados: perfil, erro, carregar } = useCarregar(perfilService.obterPerfil, 'Não consegui abrir seus dados.')
  const [baixando, setBaixando] = useState(false)

  const baixar = async () => {
    setBaixando(true)
    try {
      const url = URL.createObjectURL(await perfilService.baixarDados())
      const link = document.createElement('a')
      link.href = url
      link.download = 'meus-dados-pulso.json'
      link.click()
      URL.revokeObjectURL(url)
      toast.success('Tá na sua pasta de downloads')
    } catch {
      // a resposta de erro vem como Blob: a mensagem da API não é legível aqui
      toast.error('Não consegui montar o arquivo. Espera um minuto e tenta de novo.')
    } finally {
      setBaixando(false)
    }
  }

  return (
    <>
      <Grupo titulo="Levar com você">
        <Linha
          icone={Download}
          cor="azul"
          titulo="Baixar tudo"
          descricao="Um arquivo com tudo que eu guardo sobre você, sem senhas."
        >
          <Button variant="secondary" size="sm" loading={baixando} onClick={baixar}>
            Baixar
          </Button>
        </Linha>
        <Linha
          icone={BarChart3}
          cor="roxo"
          titulo="Relatórios"
          descricao="Em planilha ou PDF, no período que você quiser."
        >
          <Link to="/reports" className="link-tela">
            Abrir relatórios
          </Link>
        </Linha>
      </Grupo>
      {perfil ? <DangerZone perfil={perfil} /> : <Espera erro={erro} onRetry={carregar} />}
    </>
  )
}
