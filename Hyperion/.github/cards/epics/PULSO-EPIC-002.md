---
card_id: "PULSO-EPIC-002"
title: "Dashboard Principal"
status: "In Progress"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:22.000Z"
categories:
  - "web"
  - "Backend"
  - "Frontend"
  - "Integração Externa"
  - "Regra de Negócio"
  - "UX / UI"
---


# [EPIC] Dashboard Principal

> **Contexto:** Painel central pós-login do Pulso — consolida saldos, gráficos, alertas de orçamento, metas ativas, saúde financeira e ponto de entrada para importação de extratos. Destino autenticado padrão: `/dashboard`.

**Refs:** RF-007–014 · RF-139 · RF-155–158 · RF-160 · RF-314–329 · RF-695–721

> **Revisão dez/2026:** o painel original está entregue. Entram correções (RF-314–317), o total acumulado (RF-318) e novas visões (RF-319–329).

> **Revisão dez/2026 (Importação):** correções, conciliação, desfazer, detalhe de cada lançamento e fase 2. A descrição original do banco é sempre preservada.

## 🎯 Objetivos

- Exibir saldo total do mês e saldos por recurso (DINHEIRO, VA, VR, VT) com variação vs. mês anterior (RF-007, RF-008)
- Gráfico receitas vs. despesas diárias do mês com seletor de período (RF-009)
- Gráfico donut de gastos por categoria (RF-010)
- Listar últimas transações, alertas de orçamento (≥80%), progresso de metas ativas (RF-011–013)
- Score de saúde financeira com checklist explicativo (RF-014)
- Importar extratos (OFX/CSV/XLSX/PDF) via modal no dashboard (RF-155–158, RF-160)
- Quick-add via chatbot para lançamento em linguagem natural (RF-139)
- Mostrar o saldo do mês e o total acumulado (RF-318)
- Olhar para a frente: quanto gastar por dia, vencimentos, previsão e ritmo (RF-319–322)
- Explicar a saúde financeira e orientar quem está começando (RF-323–325)

## 📏 Decisões

- "Disponível no mês" continua; o total acumulado aparece junto.
- Blocos de cartão, veículo e casa só aparecem para quem usa o módulo.

## ❓ Regras propostas, a confirmar

- "Quanto posso gastar" considera só o dinheiro; VA, VR e VT ficam de fora.
- A previsão usa a média diária dos gastos do mês, mais as contas já agendadas.
- A saúde financeira só mostra nota quando houver pelo menos uma receita ou despesa no mês.

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/dashboard` | Dashboard | Carrega `GET /dashboard?mes=YYYY-MM`; header com saudação + importar extrato |
| Modal import | ImportStatementModal | pick → mapping (CSV) → preview → confirmar → recarrega dashboard |

**Layout:** `MainLayout` + sidebar · **API única:** `GET /api/dashboard` · **Redirect pós-login:** `/dashboard`

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Transações | `transactionService.calcularResumo`, `transactionRepository.listarPorUsuario` |
| Orçamento | `budgetService.obterStatusOrcamento` → alertas ≥80% |
| Metas | `metaRepository.listarPorUsuario` (status ATIVA, limite 4) |
| VT | `transportService.obterSaldoVt` para saldo VT em tempo real |
| Importação | `POST /importacoes/analisar` + `POST /importacoes/confirmar` |
| Notificações | `NotificationPanel` no header (MainLayout) — tipos linkam para `/dashboard` |

## 🎨 Protótipo

- Dashboard: `telas/Carteira.dc.html`
- A nota aberta: `telas/DbNota.dc.html`
- Gasto sem categoria: `telas/DbSemcat.dc.html`
- Os primeiros passos: `telas/PrimeiraVez.dc.html`
- A nota de saúde: `telas/NotaSaude.dc.html`
- Complete seu Pulso, as contas: `telas/DbNovo.dc.html`
- Os 4 passos prontos: `telas/DbTopo.dc.html`
- Confere antes de entrar: `telas/ImCon.dc.html`
- Antes de ler o PDF: `telas/ImIa.dc.html`
- Resumo e desfazer: `telas/ImFim.dc.html`
- Importações feitas: `telas/ImFei.dc.html`
- Transações: `telas/Transacoes.dc.html`
- Importar extrato: `telas/Extrato.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- O Início ganhou "Arrumar o Início" (esconder e ordenar) e o resumo do dia
- A nota de saúde usa pesos: sobra 25, contas em dia 25, limites 20, reserva 20 e metas 10

## 🔗 Sub-issues

- PULSO-FEAT-006
- PULSO-FEAT-007
- PULSO-FEAT-008
- PULSO-FEAT-009
- PULSO-FEAT-010
- PULSO-FEAT-011
- PULSO-FEAT-153
- PULSO-FEAT-154
- PULSO-FEAT-155
- PULSO-FEAT-156
- PULSO-FEAT-157
- PULSO-FEAT-158
- PULSO-FEAT-237
- PULSO-FEAT-238
- PULSO-FEAT-239
- PULSO-FEAT-240
- PULSO-FEAT-241
- PULSO-FEAT-268

## 📋 Resumo

### ✅ Concluído
- Painel com saldos, gráficos, alertas, metas e saúde financeira (RF-007–014)
- Importação de extratos (RF-155–158, RF-160) e lançamento rápido (RF-139)

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Ajustes: FEAT-153
- Total acumulado: FEAT-154
- Novas visões: FEAT-155 e FEAT-156
- Depois: FEAT-157 (fase 2) e FEAT-158 (depende dos novos módulos)
- Importação: FEAT-237 a 241
