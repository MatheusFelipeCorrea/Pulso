---
card_id: "PULSO-TASK-372"
title: "Tela: Integrações: viagens, dashboard, insights e assistente"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-141"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Integrações: viagens, dashboard, insights e assistente

> **Contexto:** Feature PULSO-FEAT-141 · Épico PULSO-EPIC-023 · site

## 🎨 Protótipo

- Dashboard: `telas/Carteira.dc.html`
- Insights: `telas/Insights.dc.html`
- Viagens e moedas: `telas/Viagens.dc.html`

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

- [ ] Módulo de Viagens deve estimar o combustível pelo consumo do veículo do usuário — RF-264
- [ ] Assistente deve registrar abastecimentos em linguagem natural (ex.: "abasteci 150 com 28 litros, 45.300 km") — RF-267
- [ ] Exibir custo do mês e próxima manutenção no dashboard e nos insights, alertando quando o consumo piorar — RF-268
- [ ] Permitir dividir o custo de uma carona ou viagem com o grupo (segunda fase) — RF-271
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-371 — API: Integrações: viagens, dashboard, insights e assistente
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
