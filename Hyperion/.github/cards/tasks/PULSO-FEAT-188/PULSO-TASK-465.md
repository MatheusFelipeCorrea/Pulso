---
card_id: "PULSO-TASK-465"
title: "Tela: Saldo, previsão e trajetos"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-188"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Saldo, previsão e trajetos

> **Contexto:** Feature PULSO-FEAT-188 · Épico PULSO-EPIC-025 · site

## 🎨 Protótipo

- Vale Transporte: `telas/ValeTransporte.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TransportVoucherPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/transport/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/transportService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O histórico mostra para onde foi cada passagem do mês
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Previsão até a recarga (RF-438)
- [ ] Trajetos e integração (RF-440)
- [ ] Ajuste de saldo (RF-442)
- [ ] Gasto do próprio bolso (RF-451)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-464 — API: Saldo, previsão e trajetos
- PULSO-TASK-328 — Vale Transporte no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
