---
card_id: "PULSO-TASK-467"
title: "Tela: Vendas"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-189"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Vendas

> **Contexto:** Feature PULSO-FEAT-189 · Épico PULSO-EPIC-025 · site

## 🎨 Protótipo

- Quando sobra, dá pra vender: `telas/VtSobra.dc.html`
- Venda fiado: `telas/VtFia.dc.html`
- Venda, aviso antes pra CLT: `telas/VtVenC.dc.html`
- CLT, seu vale compensa?: `telas/VtClt.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TransportVoucherPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/transport/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/transportService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Quanto pode vender (RF-439)
- [ ] Venda fiado e cobrança (RF-443)
- [ ] Desconto e média das vendas (RF-450)
- [ ] Aviso para CLT continua valendo
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-466 — API: Vendas
- PULSO-TASK-328 — Vale Transporte no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
