---
card_id: "PULSO-TASK-189"
title: "Manter a recorrência mensal após pagar o lembrete original (RN-098) (BUG-09)"
status: "Backlog"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-089"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Regra de Negócio"
  - "Cron"
---

# [TASK] Manter a recorrência mensal após pagar o lembrete original (RN-098) (BUG-09)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-089 · Achado **BUG-09** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Marcar o lembrete original como pago interrompe a geração mensal; instâncias geradas não copiam a hora nem sincronizam com o Google.

## ✅ Critérios de Aceite

- Template pago continua gerando instâncias
- Instâncias copiam `horaLembrete` e sincronizam quando o Google está conectado
- Testes cobrem os casos

## 📎 Specs relacionadas

- PULSO-FEAT-033: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-033-jobs-alertas-e-recorrencia/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-189

## 📋 Resumo

### ⏳ Pendente
- Corrigir e testar
