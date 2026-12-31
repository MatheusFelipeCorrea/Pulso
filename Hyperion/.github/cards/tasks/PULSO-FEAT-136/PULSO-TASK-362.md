---
card_id: "PULSO-TASK-362"
title: "Tela: Custos e custo real por mês"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-136"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Custos e custo real por mês

> **Contexto:** Feature PULSO-FEAT-136 · Épico PULSO-EPIC-023 · site

## 🎨 Protótipo

- Quanto custa de verdade: `telas/VeCustos.dc.html`
- Abasteci: `telas/VeGasto.dc.html`
- Valores escondidos: `telas/VeOculto.dc.html`
- Custos (celular): `telas/CelVeDet.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/VehiclesPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/vehicles/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/vehicleService.js` (NOVO — CRIAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Despesas por tipo — RF-189
- [ ] Custo mensal médio, com a desvalorização — RF-190
- [ ] IPVA estimado pelo estado (segunda fase) — RF-192
- [ ] Permitir informar valor de compra, IPVA e seguro de um veículo que o usuário já possui — RF-253
- [ ] Permitir marcar o veículo em um gasto de Transações ou do cartão, sem lançar duas vezes — RF-256
- [ ] Os dados de veículos devem entrar no download dos dados e na exclusão da conta — RF-257
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-361 — API: Custos e custo real por mês
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
