---
card_id: "PULSO-TASK-374"
title: "Tela: Dossiê de venda, trabalho e veículo compartilhado"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-142"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Dossiê de venda, trabalho e veículo compartilhado

> **Contexto:** Feature PULSO-FEAT-142 · Épico PULSO-EPIC-023 · site

## 🎨 Protótipo

- Veículo vendido: `telas/VeVend.dc.html`
- Abastecimentos: `telas/VeUso.dc.html`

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

- [ ] Gerar um PDF com o histórico de manutenções para a venda do veículo (segunda fase) — RF-273
- [ ] Comparar o ganho com o custo por km para quem usa o veículo no trabalho (segunda fase) — RF-274
- [ ] Permitir dividir os custos de um veículo compartilhado (segunda fase) — RF-275
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-373 — API: Dossiê de venda, trabalho e veículo compartilhado
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
