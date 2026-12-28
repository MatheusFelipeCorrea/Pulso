import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, Download, TriangleAlert } from 'lucide-react'
import { Button } from '@/design-system/components/buttons/Button/Button.jsx'
import { useToast } from '@/design-system/components'
import * as perfilService from '@/services/perfilService.js'
import { Grupo, Linha } from './ui.jsx'

export function DadosSection() {
  const toast = useToast()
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
      toast.success('Arquivo gerado.')
    } catch {
      // a resposta de erro vem como Blob: a mensagem da API não é legível aqui
      toast.error('Não foi possível gerar o arquivo. Aguarde um minuto e tente de novo.')
    } finally {
      setBaixando(false)
    }
  }

  return (
    <div className="cfg-stack">
      <Grupo titulo="Cópia">
        <Linha icone={Download} titulo="Baixar meus dados" descricao="Um arquivo JSON com tudo que o Pulso guarda sobre você, sem senhas.">
          <Button variant="outline" size="sm" loading={baixando} onClick={baixar}>
            Baixar
          </Button>
        </Linha>
        <Linha icone={BarChart3} titulo="Relatórios" descricao="Para planilha ou PDF, com o período que você escolher.">
          <Link to="/reports" className="profile-link">
            Abrir relatórios
          </Link>
        </Linha>
      </Grupo>
      <Grupo titulo="Exclusão">
        <Linha icone={TriangleAlert} titulo="Excluir minha conta" descricao="Definitivo. Fica na zona de perigo do seu perfil.">
          <Link to="/profile" className="profile-link cfg-link--perigo">
            Ir para o perfil
          </Link>
        </Linha>
      </Grupo>
    </div>
  )
}
