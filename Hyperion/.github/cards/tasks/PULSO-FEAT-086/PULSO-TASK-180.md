---
card_id: "PULSO-TASK-180"
title: "Corrigir a conclusão automática da meta de grupo (RN-119) (BUG-01)"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-086"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Banco de Dados"
---

# [TASK] Corrigir a conclusão automática da meta de grupo (RN-119) (BUG-01)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-086 · Achado **BUG-01** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`criarAporte` grava `concluidaEm`, mas `MetaGrupo` não tem essa coluna. O aporte que atinge o alvo falha e é revertido; `META_ATINGIDA` nunca sai.

## ✅ Critérios de Aceite

- Migration adiciona `concluida_em` em `metas_grupo` (ou o campo deixa de ser gravado)
- Aporte que atinge o alvo conclui a meta e notifica
- Teste cobre a conclusão

## 📎 Specs relacionadas

- PULSO-FEAT-042: `Hyperion/.github/plans/specs/PULSO-EPIC-008/PULSO-FEAT-042-metas-compartilhadas-e-aportes/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-180

## 📋 Resumo

### ✅ Entregue
- Migration `20260805110000_meta_grupo_concluida_em` (`ADD COLUMN IF NOT EXISTS concluida_em`) e campo `concluidaEm` no model `MetaGrupo`.
- `criarAporte` passa a concluir a meta e a notificação `META_ATINGIDA` deixa de ser bloqueada pelo erro do update.
- Testes: `tests/unit/repositories/grupoRepository.criarAporte.test.js` (4 casos, incluindo verificação do schema).
