---
card_id: "PULSO-EPIC-008"
title: "Grupos"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:28.000Z"
categories:
  - "web"
  - "Backend"
  - "Banco de Dados"
  - "Frontend"
  - "Regra de Negócio"
---


# [EPIC] Grupos

> **Contexto:** Espaços compartilhados para viagens e metas em grupo — convites PULSO-XXXX, papéis admin/membro, viagem compartilhada com pretensões, metas com aportes, chat com polling e notificações de atividade.

**Refs:** RF-088–102 · RF-520–553 · RN-111–120

> **Revisão dez/2026:** correções de metas, aportes, pretensões e convite; dinheiro do grupo; viagem antes, durante e depois; fase 2. RF-522 muda a regra das pretensões (RN-115–117).

## 🎯 Objetivos

- CRUD de grupos com nome, descrição e imagem (URL ou upload) (RF-088)
- Código convite `PULSO-XXXX`, preview e entrar via código (RF-089, RF-090, RN-111)
- Papéis ADMIN/MEMBRO; admin remove membro e altera papel (RF-091, RF-100, RN-114)
- Viagem compartilhada 1:1 por grupo; pretensões por membro; total agregado (RF-092–094)
- Toggle divisão *Por pretensão* / *Divisão igual* persistido (`modoDivisao`) (RF-095)
- Até 5 metas compartilhadas; aportes rastreados por membro (RF-096–097, RN-118–119)
- Finanças pessoais isoladas dos dados do grupo (RF-098)
- Sair do grupo; admin exclui grupo com notificação (RF-099, RN-120)
- Painel detalhe com 4 cards: viagem, metas, membros, chat (RF-101)
- Chat paginado + polling ~3s (pausa tab oculta) (RF-102)
- Rate limit 20 req/min em preview/entrar
- Notificações `GRUPO_ATIVIDADE` e `META_ATINGIDA` (escopo GRUPO)

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/groups` | Lista grupos | Criar, entrar, convidar, excluir/sair |
| `/groups/:id` | Detalhe | Viagem, metas, membros, chat, RF-095 |
| `/groups/join/:codigo` | Redirect entrar | Deep link convite |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Viagens | `TripFormModal` vincular viagem pessoal → grupo |
| Notificações | `grupoNotificationService` |
| Divisão de Despesas | RF-115–120 standalone — integração RF-095 pendente |
| tripFlightPriceService | `GET /grupos/:id/viagem/media-passagem` |

## 🎨 Protótipo

- Grupos: `telas/Grupos.dc.html`
- Meta, e onde o dinheiro fica: `telas/GpMt.dc.html`
- Corrigir o que você colocou: `telas/GpAd.dc.html`
- O valor de outra pessoa: `telas/GpAdO.dc.html`
- Excluir meta com dinheiro: `telas/GpXm.dc.html`
- Pessoas: `telas/GpPs.dc.html`
- Entrar com código: `telas/GpEn.dc.html`
- Convidar: `telas/GpCv.dc.html`
- Avisos do grupo: `telas/GpAv.dc.html`
- Dinheiro, com o que espera você: `telas/GpDin.dc.html`
- Como dividem: `telas/GpPw.dc.html`
- Viagem, planejando: `telas/GpVia.dc.html`
- Viagem, no dia 3: `telas/GpV1.dc.html`
- Viagem, o acerto: `telas/GpV2.dc.html`
- Anotar gasto: `telas/GpGi.dc.html`
- Puxar uma viagem: `telas/GpVk.dc.html`
- Tudo o que rolou: `telas/GpHs.dc.html`
- Grupo arquivado: `telas/GpArq.dc.html`
- Sair do grupo: `telas/GpSr.dc.html`
- Resumo pra mandar: `telas/GpRz.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Dados pessoais nunca aparecem para o grupo
- Código de convite com 8 caracteres

## 🔗 Sub-issues

- PULSO-FEAT-040
- PULSO-FEAT-041
- PULSO-FEAT-042
- PULSO-FEAT-043
- PULSO-FEAT-044
- PULSO-FEAT-045
- PULSO-FEAT-205
- PULSO-FEAT-206
- PULSO-FEAT-207
- PULSO-FEAT-208
- PULSO-FEAT-209
- PULSO-FEAT-210
- PULSO-FEAT-272

## 📋 Resumo

### ✅ Concluído
- Escopo RF-088–102 e RN-111–120 mapeado
- Hierarquia Epic → 6 Features → 12 Tasks definida

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Revisão dez/2026: PULSO-FEAT-205 a 210
- Integração toggle RF-095 ↔ `/expense-split` — evolução futura
