---
card_id: "PULSO-TASK-503"
title: "Tela: Viagem antes, durante e depois"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-208"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Viagem antes, durante e depois

> **Contexto:** Feature PULSO-FEAT-208 · Épico PULSO-EPIC-008 · site

## 🎨 Protótipo

- Viagem, planejando: `telas/GpVia.dc.html`
- Viagem, no dia 3: `telas/GpV1.dc.html`
- Viagem, o acerto: `telas/GpV2.dc.html`
- Anotar gasto: `telas/GpGi.dc.html`
- Puxar uma viagem: `telas/GpVk.dc.html`
- Viagem (celular): `telas/CelGpV.dc.html`
- O acerto (celular): `telas/CelGpA.dc.html`
- Anotar gasto (celular): `telas/CelGpG.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GroupsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/GroupDetailPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/groups/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/grupoService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Várias viagens com histórico (RF-525)
- [ ] Copiar orçamento (RF-526)
- [ ] Gastos reais (RF-535)
- [ ] Fechamento (RF-536)
- [ ] Pesos (RF-539)
- [ ] Participar de parte (RF-540)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-502 — API: Viagem antes, durante e depois
- PULSO-TASK-336 — Grupos e página do grupo no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
