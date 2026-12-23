---
card_id: "PULSO-TASK-253"
title: "Atualizar requisitos do módulo de relatórios"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-018"
due_date: null
board_sync_at: null
categories:
  - "Documentação"
---

# [TASK] Atualizar requisitos do módulo de relatórios

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-018. Alinhar o documento de requisitos às decisões do PO.

## 🛠️ Implementação

### `Documentacao/01-Produto/Requisitos/Readme.md` (EXISTENTE — MODIFICAR)
- Reescrever **RF-068**: de gráfico de pizza para "análise por categoria com seleção e barras mensais"
- Ajustar RF-067 / RF-069..072 ao filtro (mês + últimos 3/6/12 meses + ano) e às exportações
- Novos RFs:
  - **RF-205** Gastos por recurso (Dinheiro, VA, VR, VT, Poupança)
  - **RF-206** Maiores gastos do período (top 5 + atalho para Transações)
  - **RF-207** Métricas rápidas (média diária, dia mais caro, categoria que mais cresceu)
  - **RF-208** Exportação em Excel com aba de resumo e abas de tabelas

### `Hyperion/.github/plans/specs/PULSO-EPIC-018/spec.bdd.md` (NOVO — CRIAR)
- Spec BDD do épico (skill acceptance-spec), vinda da PULSO-TASK-243

## ✅ Critérios de Aceite

- Tabela de rastreabilidade do módulo 09 aponta para PULSO-EPIC-018

## 📋 Resumo

### ✅ Concluído
- Módulo 09 do `Readme.md` de requisitos: RF-067 e RF-069..072 ajustados ao filtro e às exportações, RF-068 reescrito (sem pizza) e novos RF-205..208, todos marcados como entregues, com nota apontando para o PULSO-EPIC-018
- Contadores atualizados: 207 RFs (124 prontos), Relatórios 10/10, distribuição por prioridade
- `PULSO-EPIC-018/spec.bdd.md` com tabela RF → cenários (12 cenários) ligada às specs da FEAT-101/102 e aos testes da API
- Cenário 8 da spec da FEAT-102 atualizado para logo e gráficos nativos do Excel
