---
card_id: "PULSO-TASK-364"
title: "Tela: Abastecimento, consumo e quilometragem"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-137"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Abastecimento, consumo e quilometragem

> **Contexto:** Feature PULSO-FEAT-137 · Épico PULSO-EPIC-023 · site

## 🎨 Protótipo

- Abastecimentos: `telas/VeUso.dc.html`
- Atualizar quilometragem: `telas/VeKm.dc.html`
- Sem histórico ainda: `telas/VeSemh.dc.html`
- Abastecimentos (celular): `telas/CelVeUso.dc.html`
- Abasteci (celular): `telas/CelVeGasto.dc.html`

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

- [ ] Abastecimentos, km/l e custo por km — RF-191
- [ ] Permitir atualizar a quilometragem do veículo — RF-254
- [ ] Registrar o tipo de combustível (flex, gasolina, álcool, diesel, GNV, elétrico ou híbrido) — RF-259
- [ ] Indicar se compensa álcool ou gasolina pelo consumo do veículo (segunda fase) — RF-270
- [ ] Lembrete para atualizar a quilometragem — RF-279
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-363 — API: Abastecimento, consumo e quilometragem
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
