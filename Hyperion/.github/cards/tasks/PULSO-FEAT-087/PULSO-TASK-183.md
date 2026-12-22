---
card_id: "PULSO-TASK-183"
title: "Fazer o histórico de migrations criar um banco do zero (BUG-02)"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-087"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Banco de Dados"
  - "CI / CD"
---

# [TASK] Fazer o histórico de migrations criar um banco do zero (BUG-02)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-087 · Achado **BUG-02** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

Nenhuma migration cria `orcamentos` e há drift na `20260529120000_badge_tags_modo_uso_meta_prioridade`. O passo `prisma migrate deploy` da CI roda com `continue-on-error`, então a falha passa despercebida.

## ✅ Critérios de Aceite

- `prisma migrate deploy` sobe num Postgres vazio sem erro
- Bancos de dev e produção não são afetados (sem recriar tabelas existentes)
- Passo da CI vira bloqueante

## 📎 Specs relacionadas

- PULSO-FEAT-046: `Hyperion/.github/plans/specs/PULSO-EPIC-009/PULSO-FEAT-046-backend-api-de-orcamentos/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-183

## 📋 Resumo

### ✅ Entregue
- Descoberta: a `20260508170137_init_ptbr` (renomeia o schema do init para português) estava aplicada nos bancos Neon mas nunca foi versionada; recriada com o mesmo nome (ignorada nos bancos existentes).
- `20260714140000_orcamentos_tabela`: cria `orcamentos` (idempotente).
- `20260805100000_schema_gaps_idempotente`: colunas/enums/índices que existiam só via `db push` (idempotente).
- `20260804130000_viagem_meta_id_unique`: troca o índice parcial homônimo pelo único completo.
- CI: `migrate deploy` agora bloqueante + `migrate diff --exit-code` contra o `schema.prisma`.
- Verificação: Postgres 16 vazio -> deploy OK -> diff sem diferenças; reaplicar as migrations novas num banco populado é no-op.
