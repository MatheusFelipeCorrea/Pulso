---
card_id: "PULSO-TASK-220"
title: "Corrigir os botões de download do app (PRD-05)"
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
---

# [TASK] Corrigir os botões de download do app (PRD-05)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-097 · Achado **PRD-05** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

APK e IPA apontam para `public/downloads/`, que não existe; o link de IPA contraria a D-012.

## ✅ Critérios de Aceite

- Botão de APK só aparece quando houver arquivo publicado
- Link de IPA removido

## 📎 Specs relacionadas

- PULSO-FEAT-038: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-038-header-footer-mobile-e-estilos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-220

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/web/src/components/features/landing/landingData.js`: `getAppDownloads()` lê `VITE_ANDROID_APK_URL` (e `VITE_ANDROID_APK_VERSION` opcional); sem APK publicado a lista fica vazia. A lista antiga (APK + IPA em `public/downloads/`) ficou comentada.
- `LandingSections.jsx` (`LandingMobile`): botão "Baixar para Android" só aparece com APK publicado; sem APK o texto informa que o app está a caminho. Link e nota de iOS removidos (D-012), mantidos como comentário.
- `Codigo/Pulso/web/.env.example`: documenta as variáveis do APK.
- Teste `Codigo/Pulso/web/tests/unit/components/landing/landingMobile.test.jsx`.
- Spec PULSO-FEAT-038 atualizada (Scenario 7).
- Para publicar: colocar o APK assinado em `public/downloads/` (ou CDN) e definir `VITE_ANDROID_APK_URL` no build da Vercel.
