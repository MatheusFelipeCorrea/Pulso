---
card_id: "PULSO-TASK-223"
title: "Evitar que a landing pisque para usuário logado (PRD-16)"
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

# [TASK] Evitar que a landing pisque para usuário logado (PRD-16)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-097 · Achado **PRD-16** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

A landing renderiza antes do redirect enquanto a sessão é verificada.

## ✅ Critérios de Aceite

- Mesmo comportamento do `GuestRoute` (nada renderiza até verificar)
- Teste cobre o redirect

## 📎 Specs relacionadas

- PULSO-FEAT-036: `Hyperion/.github/plans/specs/PULSO-EPIC-007/PULSO-FEAT-036-shell-e-roteamento-publico/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-223

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/web/src/utils/sessionHint.js`: marcador `pulso:session-hint` no `localStorage` (só "1", sem dados pessoais) indicando que a última verificação de sessão terminou autenticada; `watchSessionHint` mantém o marcador a cada verificação concluída (login, `GET /me`, logout).
- `Codigo/Pulso/web/src/store/index.js`: registra `watchSessionHint(store)`.
- `Codigo/Pulso/web/src/pages/LandingPage.jsx`: com marcador e sessão ainda não verificada, mostra só "Carregando..." (como o `GuestRoute`) e redireciona para `/dashboard` ao confirmar; sem sessão a landing aparece.
- Decisão: visitantes sem marcador continuam vendo a landing imediatamente, para a homepage não ficar vazia enquanto a API acorda (cold start do Render). Um usuário logado sem marcador (primeiro acesso após o deploy ou `localStorage` limpo) ainda pode ver a landing piscar uma vez.
- Teste `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx` (espera sem piscar, redirect, visitante e sincronização do marcador).
- Spec PULSO-FEAT-036 atualizada (Scenarios 1, 3 e 5).
