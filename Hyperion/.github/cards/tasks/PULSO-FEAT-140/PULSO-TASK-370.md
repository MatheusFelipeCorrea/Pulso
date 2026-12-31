---
card_id: "PULSO-TASK-370"
title: "Tela: Comparar, trocar e financiar"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-140"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Comparar, trocar e financiar

> **Contexto:** Feature PULSO-FEAT-140 · Épico PULSO-EPIC-023 · site

## 🎨 Protótipo

- Comparar: `telas/VeComp.dc.html`
- Simular troca: `telas/VeTroca.dc.html`
- Vale a pena ter carro?: `telas/VeVale.dc.html`
- A moto, com financiamento: `telas/VeMoto.dc.html`
- Vendi: `telas/VeVender.dc.html`
- Comparar (celular): `telas/CelVeComp.dc.html`
- Simular troca (celular): `telas/CelVeTroca.dc.html`
- Vale a pena? (celular): `telas/CelVeVale.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/VehiclesPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/vehicles/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/vehicleService.js` (NOVO — CRIAR)

**O que fazer**

- A troca também usa a busca de veículo zero ou usado
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Comparar veículos lado a lado — RF-195
- [ ] Simular a troca — RF-196
- [ ] Ligar a compra a uma meta (segunda fase) — RF-197
- [ ] Registrar o financiamento do veículo atual e exibir parcelas, saldo devedor e quanto sobraria vendendo hoje — RF-252
- [ ] Comparar o custo real de ter o veículo com o de usar aplicativo e ônibus (segunda fase) — RF-269
- [ ] Permitir informar cotações de seguro e revisão de um veículo antes da compra e usá-las no comparativo (segunda fase) — RF-276
- [ ] Registrar a venda e ver o custo total, da compra à venda — RF-277
- [ ] Custos de transferência, emplacamento e vistoria na simulação — RF-278
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-369 — API: Comparar, trocar e financiar
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
