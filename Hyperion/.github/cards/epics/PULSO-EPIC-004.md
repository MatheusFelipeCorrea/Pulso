---
card_id: "PULSO-EPIC-004"
title: "Metas Financeiras"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:24.000Z"
categories:
  - "web"
  - "Backend"
  - "Banco de Dados"
  - "Frontend"
  - "Regra de Negócio"
---


# [EPIC] Metas Financeiras

> **Contexto:** Planejamento de objetivos financeiros — criar metas com valor-alvo e prazo, registrar aportes manuais, acompanhar progresso visual, pausar/retomar/concluir; sugerir valor mensal; meta especial de reserva de emergência com base no gasto médio.

**Refs:** RF-026–032 · RF-142 · RF-353–373 · RN-061–068

> **Revisão dez/2026:** o módulo original está entregue. O aporte passa a separar o dinheiro (RF-353), e entram retirada, planejamento de aportes e novas formas de acompanhar.

## 🎯 Objetivos

- CRUD de metas pessoais (nome, valor-alvo, prazo, descrição, prioridade, tipo curto/longo prazo)
- Aportes manuais com validação de valor restante e data não futura
- Progresso com barra, percentual e sugestão mensal (RN-067)
- Transições de status: ATIVA ↔ PAUSADA, auto-conclusão ao atingir valor (RN-063)
- Notificação `META_ATINGIDA` ao concluir meta (RF-032)
- Sugestão de reserva de emergência: média de 3 meses de despesas × N meses (RF-142, padrão 6)
- Alerta visual "Meta vencida" quando prazo passou sem conclusão (RN-068)
- Exclusão de aporte em meta concluída reabre meta para ATIVA quando aplicável
- Resumo agregado: totais, progresso médio, categorias por tipo/status, atividade recente

## 📏 Decisões

- Guardar numa meta tira o valor do disponível; dinheiro que já estava guardado não muda o saldo.
- Só dinheiro e poupança podem ir para uma meta; VA, VR e VT não.
- Excluir uma meta com dinheiro guardado nunca devolve sozinho: o usuário escolhe o destino (RF-373).

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/goals` | Metas Financeiras | Tabs (todas/ativas/pausadas/concluídas), busca, filtros de prazo, sidebar resumo |
| Modal | Nova/Editar meta | Campos + atalho "Reserva de Emergência"; histórico de aportes no edit |
| Modal | Registrar aporte | Valor + data; validação valor restante |
| Modal | Excluir meta | Confirmação irreversível |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Transações | `transactionRepository.calcularAgregados` para sugestão RF-142 |
| Notificações | `META_ATINGIDA` em `registrarAporte` |
| Gamificação | `processarAposCriarMeta` em `criarMeta` |
| Dashboard | Widget `DashboardActiveGoals` (RF-013) |
| Viagens | `Viagem.metaId` 1:1 opcional — `onDelete: SetNull` (RN-073) |
| Planejamento de Compra | `ItemPlanejamentoCompra.metaId` vinculável (RF-137) |
| Grupos | Metas compartilhadas em epic separado (`MetaGrupo`) |

## 🎨 Protótipo

- Metas: `telas/Metas.dc.html`
- Guardar dinheiro: `telas/Guardar.dc.html`
- Tirar, com motivo: `telas/MtTirar.dc.html`
- Usar o dinheiro: `telas/MtUsar.dc.html`
- Excluir com dinheiro dentro: `telas/MtExcl.dc.html`
- Meta pronta pra usar: `telas/MtPronta.dc.html`
- Nova meta: `telas/NovaMeta.dc.html`
- Meta completa: `telas/MetaCompleta.dc.html`
- Dar um jeito na atrasada: `telas/MtJeito.dc.html`
- Distribuir nas metas: `telas/MtDistr.dc.html`
- Virou o mês, sobrou: `telas/MtVirada.dc.html`
- Distribuir nas metas: `telas/Distribui.dc.html`
- Metade do caminho: `telas/MtMarco.dc.html`
- Desenhos pra meta: `telas/DsMeta.dc.html`
- Rendeu: `telas/MtRende.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- A Poupança fica separada das metas

## 🔗 Sub-issues

- PULSO-FEAT-018
- PULSO-FEAT-019
- PULSO-FEAT-020
- PULSO-FEAT-021
- PULSO-FEAT-022
- PULSO-FEAT-165
- PULSO-FEAT-166
- PULSO-FEAT-167
- PULSO-FEAT-168
- PULSO-FEAT-169

## 📋 Resumo

### ✅ Concluído
- Metas, aportes, progresso, sugestão mensal, pausa, conclusão e reserva de emergência

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- FEAT-165 e FEAT-166 primeiro, depois FEAT-167 e FEAT-168
- FEAT-169 na fase 2
