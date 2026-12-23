---
card_id: "PULSO-TASK-243"
title: "Testes de integração e contrato da API de relatórios"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-100"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "QA / Testes"
---

# [TASK] Testes de integração e contrato da API de relatórios

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-100. Garantir que o contrato da feature não quebre a tela.

## 🛠️ Implementação

### `api/tests/integration/reportRoutes.test.js` (NOVO — CRIAR)
Seguir padrão dos testes em `api/tests/integration/`
- 401 sem token; 400 com query inválida; 200 com as chaves do contrato
- Isolamento: usuário A não vê dados do usuário B

### `api/tests/unit/services/reportService.test.js` (NOVO — CRIAR)
- Cenários de mês com e sem dados, virada de ano, recurso zerado e categoria nova

### Spec BDD
- Criar `spec.bdd.md` do épico em `Hyperion/.github/plans/specs/PULSO-EPIC-018/` (skill acceptance-spec)

## ✅ Critérios de Aceite

- `npx jest` verde e lint da API com 0 erros

## 📋 Resumo

### ⏳ Pendente
- Tudo
