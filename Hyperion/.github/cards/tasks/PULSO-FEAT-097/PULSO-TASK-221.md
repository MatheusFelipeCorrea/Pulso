---
card_id: "PULSO-TASK-221"
title: "Criar o menu mobile da homepage (RF-085) (PRD-06)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-097"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
  - "UX / UI"
---

# [TASK] Criar o menu mobile da homepage (RF-085) (PRD-06)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-097 · Achado **PRD-06** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Abaixo de 900px somem a navegação e o "Entrar", sem menu hambúrguer.

## ✅ Critérios de Aceite

- Menu hambúrguer com navegação e "Entrar"
- Teste de render do header

## 📎 Specs relacionadas

- PULSO-FEAT-038: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-038-header-footer-mobile-e-estilos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-221

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/web/src/components/features/landing/PublicHeader.jsx`: botão "Abrir menu"/"Fechar menu" (`aria-expanded`, `aria-controls`) que abre o "Menu mobile" com os itens de navegação (scroll na homepage, links `/#id` fora dela) e "Entrar"; fecha ao escolher um item ou com Escape.
- `Codigo/Pulso/web/src/styles/landing.css`: estilos do hambúrguer e do painel; ocultos a partir de 900px; ajustes de espaçamento abaixo de 640px.
- Teste `Codigo/Pulso/web/tests/unit/components/landing/publicHeader.test.jsx`.
- Spec PULSO-FEAT-038 atualizada (Scenario 6).
