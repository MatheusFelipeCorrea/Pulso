---
card_id: "PULSO-EPIC-024"
title: "Modo Casal, Família e República"
status: "Backlog"
type: "Epic"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
  - "UX / UI"
  - "Banco de Dados"
  - "Cibersegurança"
---

# [EPIC] Modo Casal, Família e República

> **Contexto:** nada do Módulo 23 existe hoje. Grupos já tem convite, papéis, chat e metas; Divisão de Despesas e Dívidas já fazem rateio, mas a Divisão guarda participantes só pelo nome.

**Refs:** RF-174 a RF-179 · RF-281 a RF-302

## ⚠️ Regras gerais

- O Pulso não impõe um jeito de dividir: tipo, organização e proporções são editáveis
- Os outros membros veem só o que foi marcado como da casa; salário, saldo e gastos pessoais ficam invisíveis
- A divisão proporcional usa porcentagens; sugerir pela renda exige autorização de todos os envolvidos
- No orçamento pessoal entra só a parte de cada um; o que foi adiantado vira valor a receber
- Uma pessoa pode participar de mais de um espaço
- Sem integração com banco: a chave Pix só é copiada e aparece apenas para os membros do espaço
- A sobra de centavos fica com quem pagou
- Lançamento contestado fica fora do acerto até ser resolvido
- Mês já fechado não muda; a correção entra no seguinte
- Só quem criou o lançamento ou um administrador pode editar
- Quem sai com pendência continua com ela registrada

## 🗺️ Fases

1. FEAT-143 → 144 → 145 → 146 → 147 → 148 → 149
2. FEAT-150

Compra no cartão marcada como da casa depende do PULSO-EPIC-022. O veículo compartilhado está no PULSO-EPIC-023 (RF-275).

## 🎨 Protótipo

- Casa: `telas/Casa.dc.html`
- Novo espaço, o tipo: `telas/CaCriar.dc.html`
- Novo espaço, o jeito de organizar: `telas/CaCriar2.dc.html`
- Novo espaço, as pessoas: `telas/CaCriar3.dc.html`
- Chamar alguém: `telas/CaChamar.dc.html`
- Sair da casa: `telas/CaSair.dc.html`
- Nenhum espaço: `telas/CaVazio.dc.html`
- Só você na casa: `telas/CaSo.dc.html`
- Quem não administra: `telas/CaMembro.dc.html`
- Pessoas: `telas/CaGente.dc.html`
- Gastos: `telas/CaGastos.dc.html`
- Novo gasto da casa: `telas/CaGasto.dc.html`
- Um gasto por dentro: `telas/CaDet.dc.html`
- Gasto contestado: `telas/CaCont.dc.html`
- Ajustes: `telas/CaAjuste.dc.html`
- O seu exemplo, num casal: `telas/CaCasal.dc.html`
- O acerto do seu exemplo: `telas/CaCasalA.dc.html`
- Contas fixas: `telas/CaFixas.dc.html`
- Acerto: `telas/CaAcerto.dc.html`
- Fechar o mês: `telas/CaFechar.dc.html`
- Pagar o acerto: `telas/CaPix.dc.html`
- Acerto pendente: `telas/CaFechado.dc.html`
- Tudo pago: `telas/CaQuite.dc.html`
- Repasse a quem paga: `telas/CaRepasse.dc.html`
- Resumo: `telas/CaResumo.dc.html`
- Caixinha e metas: `telas/CaCaixa.dc.html`
- Colocar na caixinha: `telas/CaPoe.dc.html`
- Família com caixinha: `telas/CaMae.dc.html`
- Dependente e mesada: `telas/CaMaeG.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Não há modo de escolher o que a outra pessoa vê: a privacidade é por lançamento

## 🔗 Sub-issues

- PULSO-FEAT-143 — Espaço: criação, membros e saída
- PULSO-FEAT-144 — Lançamentos da casa e privacidade
- PULSO-FEAT-145 — Divisão e rateio
- PULSO-FEAT-146 — Contas fixas e quem paga
- PULSO-FEAT-147 — Acerto de contas e fechamento do mês
- PULSO-FEAT-148 — Orçamento, metas, caixinha e resumo
- PULSO-FEAT-149 — Avisos do espaço
- PULSO-FEAT-150 — Dependentes, mesada, assistente e lista de compras
- PULSO-FEAT-271 — Rotina da casa, aluguel e consumo
