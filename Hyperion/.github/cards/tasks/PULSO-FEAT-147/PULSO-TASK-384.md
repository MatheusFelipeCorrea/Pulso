---
card_id: "PULSO-TASK-384"
title: "Tela: Acerto de contas e fechamento do mês"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-147"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Acerto de contas e fechamento do mês

> **Contexto:** Feature PULSO-FEAT-147 · Épico PULSO-EPIC-024 · site

## 🎨 Protótipo

- Acerto: `telas/CaAcerto.dc.html`
- Fechar o mês: `telas/CaFechar.dc.html`
- Pagar o acerto: `telas/CaPix.dc.html`
- Acerto pendente: `telas/CaFechado.dc.html`
- Tudo pago: `telas/CaQuite.dc.html`
- Repasse a quem paga: `telas/CaRepasse.dc.html`
- Acerto (celular): `telas/CelCa3.dc.html`
- Pagar o acerto (celular): `telas/CelCaPix.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/HouseholdPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/household/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/householdService.js` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Acerto de contas e quitações — RF-179
- [ ] Fechamento do mês com resumo e acerto único — RF-284
- [ ] Chave Pix no acerto — RF-296
- [ ] O Pulso gera o Pix, mas não processa pagamento nem confirma recebimento
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-383 — API: Acerto de contas e fechamento do mês
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
