---
card_id: "PULSO-FEAT-071"
title: "Agregação de contexto financeiro do usuário"
status: "Done"
type: "Feature"
priority: "Highest"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-013"
due_date: null
board_sync_at: "2026-08-26T15:30:43.000Z"
categories:
  - "Backend"
  - "Banco de Dados"
  - "Regra de Negócio"
---


# [FEATURE] Agregação de contexto financeiro do usuário

> **Contexto:** Montar o “dossier” determinístico que alimenta o prompt — só dados do `usuarioId`.

## 📝 Descrição

Implementar builder de contexto + persistência do snapshot gerado.

## ✅ Critérios de Aceite

Contexto mínimo por mês de referência:

| Bloco | Conteúdo |
|-------|----------|
| Fluxo | Receitas/despesas mês atual e anteriores (3+ meses) |
| Categorias | Totais e ranking; comparação MoM |
| Estabelecimentos | Frequência/média por descrição (ex.: almoço, delivery) quando houver dados |
| Orçamento | Limites, % usado, estourados |
| Metas | Progresso, prazo, valor restante |
| Recursos | Saldos / ritmo VA-VR-VT se disponível |
| Perfil | `modoUso`, renda planejada (se houver) |

- Filtrar sempre por `usuarioId` (isolamento total)
- Snapshot persistido (model novo ou JSON em tabela dedicada) para cache/histórico
- Payload compacto o bastante para caber no prompt (agregados, não dump bruto de todas as linhas)

## 🔗 Sub-issues

- PULSO-TASK-142
- PULSO-TASK-143

## 📋 Resumo

### ✅ Concluído
- Contexto financeiro agregado por usuário (mês atual, meses anteriores, categorias, metas, orçamento e recursos)
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-013/`

### ⏳ Pendente
- Nada
