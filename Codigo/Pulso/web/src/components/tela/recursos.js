import { Apple, Banknote, Bus, PiggyBank, Utensils } from 'lucide-react'

/** De onde sai o dinheiro: nome, ícone e cor de módulo. Fonte única de todas as telas. */
export const resourceConfig = {
  DINHEIRO: { label: 'Dinheiro', icon: Banknote, cor: 'roxo' },
  VA: { label: 'Vale-Alimentação', icon: Apple, cor: 'verde' },
  VR: { label: 'Vale-Refeição', icon: Utensils, cor: 'laranja' },
  VT: { label: 'Vale-Transporte', icon: Bus, cor: 'azul' },
  POUPANCA: { label: 'Poupança', icon: PiggyBank, cor: 'rosa' },
}

export const getResourceConfig = (tipo) => resourceConfig[tipo] ?? resourceConfig.DINHEIRO
