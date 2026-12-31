/** O que cada modo de uso enxerga (RF-103 e RF-104). Trocar de modo só esconde, nunca apaga. */
export const MODOS_USO = [
  { value: 'ESTAGIARIO', label: 'Estagiário', ajuda: 'Bolsa, vales e transporte' },
  { value: 'CLT', label: 'CLT', ajuda: 'Salário, vales e transporte' },
  { value: 'PJ', label: 'PJ / Freelancer', ajuda: 'Renda que varia, vale se tiver' },
  { value: 'PESSOA_FISICA', label: 'Pessoa física', ajuda: 'Só a renda principal' },
]

export function camposDeReceita(modoUso, vtHabilitado) {
  const comVaVr = modoUso === 'ESTAGIARIO' || modoUso === 'CLT'
  const comVt = comVaVr || (modoUso === 'PJ' && vtHabilitado === true)

  return [
    { valor: 'valorSalario', dia: 'diaSalario', label: modoUso === 'ESTAGIARIO' ? 'Bolsa-auxílio' : modoUso === 'CLT' ? 'Salário' : 'Renda principal' },
    ...(comVaVr
      ? [
          { valor: 'valorVa', dia: 'diaVa', label: 'Vale Alimentação' },
          { valor: 'valorVr', dia: 'diaVr', label: 'Vale Refeição' },
        ]
      : []),
    ...(comVt ? [{ valor: 'valorVt', dia: 'diaVt', label: 'Vale Transporte' }] : []),
  ]
}

export const mensagemDeErro = (erro, padrao = 'Não deu certo. Tenta de novo.') =>
  erro?.response?.data?.message || padrao

export const formatarData = (valor) => (valor ? new Date(valor).toLocaleDateString('pt-BR') : null)
