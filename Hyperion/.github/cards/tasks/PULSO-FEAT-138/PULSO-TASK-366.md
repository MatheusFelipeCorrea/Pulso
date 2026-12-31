---
card_id: "PULSO-TASK-366"
title: "Tela: Manutenção, documentos e garantias"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-138"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Manutenção, documentos e garantias

> **Contexto:** Feature PULSO-FEAT-138 · Épico PULSO-EPIC-023 · site

## 🎨 Protótipo

- Manutenção e documentos: `telas/VeManut.dc.html`
- Fiz uma manutenção: `telas/VeFiz.dc.html`
- Manutenção atrasada: `telas/VeAtras.dc.html`
- Cartão de emergência: `telas/VeSos.dc.html`
- Colocar telefone: `telas/VeSos2.dc.html`
- Manutenção (celular): `telas/CelVeManut.dc.html`
- Emergência (celular): `telas/CelVeSos.dc.html`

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

- [ ] Manutenções por km ou data — RF-193
- [ ] Vencimentos no calendário e lembretes — RF-194
- [ ] Sugerir um plano de manutenção editável para carro e para moto — RF-258
- [ ] Registrar a garantia de peças e serviços e avisar antes de vencer — RF-265
- [ ] Registrar a oficina de cada serviço, com a avaliação do usuário — RF-266
- [ ] Avisar o vencimento da CNH e o prazo de desconto de multas (segunda fase) — RF-272
- [ ] Cartão de emergência com seguradora, guincho, apólice e franquia — RF-280
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-365 — API: Manutenção, documentos e garantias
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
