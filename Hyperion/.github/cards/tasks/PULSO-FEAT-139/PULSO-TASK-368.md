---
card_id: "PULSO-TASK-368"
title: "Tela: Ficha do veículo e comprar de novo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-139"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ficha do veículo e comprar de novo

> **Contexto:** Feature PULSO-FEAT-139 · Épico PULSO-EPIC-023 · site

## 🎨 Protótipo

- Ficha e comprar de novo: `telas/VeFicha.dc.html`
- Comprar de novo: `telas/VeCompra.dc.html`
- Ficha (celular): `telas/CelVeFicha.dc.html`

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

- [ ] Guardar a ficha do veículo: óleo, filtros, pneus e calibragem, bateria, velas e relação — RF-261
- [ ] Abrir, já preenchida, a busca de um item da ficha nas lojas escolhidas pelo usuário — RF-262
- [ ] Registrar quanto e onde o usuário pagou por cada item da ficha — RF-263
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-367 — API: Ficha do veículo e comprar de novo
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
