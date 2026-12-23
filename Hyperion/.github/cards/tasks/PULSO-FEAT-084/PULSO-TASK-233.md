---
card_id: "PULSO-TASK-233"
title: "Avisar no front quando o login/conexão com o Google falha"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-084"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Frontend"
---

# [TASK] Avisar no front quando o login/conexão com o Google falha

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-084 · Complemento do achado **SEC-01** (PULSO-TASK-171) do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Desde a PULSO-TASK-171, qualquer falha no callback do Google Agenda (erro devolvido pelo Google, `state` inválido/reutilizado ou `code` rejeitado) redireciona para `/calendar?google=error`, mas o web só tratava `google=connected`: o usuário voltava para o calendário sem nenhum aviso e o parâmetro ficava na URL.

O login com Google não tem a lacuna: a falha vai para `/auth/callback?error=google_auth_failed`, que já mostra a tela "Não foi possível entrar".

## ✅ Critérios de Aceite

- Ao abrir o Calendário com `google=error`, aparece um toast de erro em pt-BR
- O parâmetro `google` é removido da URL com `replace`, sem repetir o aviso (inclusive em `StrictMode`)
- Os demais parâmetros da URL são mantidos
- Teste Vitest cobrindo o aviso e a limpeza da URL

## 📎 Specs relacionadas

- PULSO-FEAT-031: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-031-google-calendar-oauth-e-sincronizacao/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-233

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/web/src/pages/CalendarPage.jsx`: novo efeito que, com `google=error`, mostra o toast "Não foi possível conectar ao Google Agenda. Tente novamente." (via `useToast`) uma única vez (guarda por `ref`) e remove `google` da URL com `setSearchParams(..., { replace: true })`, preservando os outros parâmetros.
- `Codigo/Pulso/web/tests/unit/pages/calendarPage.test.jsx`: testes em `StrictMode` para o toast único com limpeza da URL e para a ausência do aviso sem o parâmetro.
- Spec `PULSO-FEAT-031` atualizada (cenário 7 e divergência do callback).
