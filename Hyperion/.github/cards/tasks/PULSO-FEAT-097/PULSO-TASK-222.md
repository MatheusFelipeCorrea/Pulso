---
card_id: "PULSO-TASK-222"
title: "Revisar o conteúdo da homepage (PRD-07)"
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

# [TASK] Revisar o conteúdo da homepage (PRD-07)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-097 · Achado **PRD-07** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

"+5.000 usuários" e depoimentos fictícios; Dashboard com selo "Em breve"; links sociais genéricos; não há seções de roadmap e preços.

## ✅ Critérios de Aceite

- Sem números ou depoimentos inventados
- Selos alinhados ao que existe
- Links sociais reais ou removidos
- Âncoras do menu apontam para seções existentes

## 📎 Specs relacionadas

- PULSO-FEAT-037: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-037-secoes-de-marketing-e-modulos/`
- PULSO-FEAT-038: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-038-header-footer-mobile-e-estilos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-222

## 📋 Resumo

### ✅ Entregue
- `LandingHero.jsx`: prova social fictícia ("+5.000 usuários", avatares e estrelas) e menção a insights de IA comentadas; subtítulo ajustado.
- `LandingPage.jsx`: seção de depoimentos fictícios (`LandingTestimonials`) retirada (comentada).
- `landingData.js`: Dashboard sem "Em breve"; IA Insights ("Beta" → "Em breve") e Gamificação ("Em breve") alinhados às telas inexistentes; destaque "IA Inteligente" trocado por "Benefícios separados"; benefícios sem IA/gamificação/relatórios; menu e rodapé sem "Preços"/"Roadmap" (sem seções correspondentes); links de Comunidade genéricos comentados.
- `LandingFooter.jsx`: ícones sociais e coluna Comunidade só aparecem quando houver perfis oficiais.
- Teste `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx`.
- Specs PULSO-FEAT-037 (Scenarios 1, 3 e 4) e PULSO-FEAT-038 (Scenarios 1 e 4) atualizadas.
- Pendência de produto: preencher perfis sociais oficiais e decidir se haverá seções de preços/roadmap.
