---
card_id: "PULSO-TASK-436"
title: "Tela: Apoio e lembretes"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-173"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Apoio e lembretes

> **Contexto:** Feature PULSO-FEAT-173 · Épico PULSO-EPIC-005 · site

## 🎨 Protótipo

- Aviso de câmbio: `telas/VgAlvo.dc.html`
- Lembrete que vai pro Calendário: `telas/VgLembra.dc.html`
- Copiar viagem: `telas/VgCopia.dc.html`
- Viagens e moedas: `telas/Viagens.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TripsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/TripDetailPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/trips/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/viagemService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/moedaService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- A mala é desenhada e se enche conforme os itens são marcados
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Checklist pronto (RF-383)
- [ ] Alerta de câmbio (RF-384)
- [ ] Copiar viagem (RF-385)
- [ ] Lembretes de passaporte, visto e check-in (RF-390)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-435 — API: Apoio e lembretes
- PULSO-TASK-333 — Viagens e moedas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
