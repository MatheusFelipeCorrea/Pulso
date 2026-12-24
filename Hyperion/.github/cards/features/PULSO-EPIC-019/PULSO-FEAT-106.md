---
card_id: "PULSO-FEAT-106"
title: "Desafios mensais personalizados com recompensa em XP"
status: "Done"
type: "Feature"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-019"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
  - "Cron"
---

# [FEATURE] Desafios mensais personalizados com recompensa em XP

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-019. A tabela `desafios_mensais` existe, mas não há código. A RN-107 previa geração pela Gemini; com a decisão de fonte híbrida, o desafio sai de **modelos de regra** sobre os dados do usuário, e a IA entra depois como provedor extra.

## 📝 Descrição

Como usuário, eu quero receber todo mês um desafio que faça sentido para os meus gastos, acompanhar o progresso e ganhar XP ao cumprir, para subir de elo melhorando de verdade.

## 🧩 Modelos de desafio

| Código | Desafio | Quando é sugerido | Progresso |
|--------|---------|-------------------|-----------|
| `REDUZIR_CATEGORIA` | Gaste {10/15/20}% menos em {categoria} | Categoria variável com maior gasto médio nos últimos 3 meses | gasto do mês vs. limite |
| `ORCAMENTO_EM_DIA` | Termine o mês sem estourar nenhum orçamento | Tem orçamentos ativos | categorias dentro do limite |
| `DIAS_ATIVOS` | Fique ativo em {15/20/25} dias do mês | Streak médio baixo | dias ativos no mês |
| `GUARDAR_RECEITA` | Guarde {10/15/20}% da sua receita | Receita recorrente e saldo positivo em algum dos últimos 3 meses | (receitas − despesas) ÷ receitas |
| `APORTAR_META` | Aporte R$ {valor} nas suas metas | Tem meta ativa | soma de aportes no mês |
| `DIAS_SEM_GASTO` | Tenha {4/6/8} dias sem nenhuma despesa | Gasta quase todo dia | dias sem despesa |
| `QUIZ_DO_MES` | Conclua {15/20/25} quizzes no mês | Poucos quizzes no mês anterior | quizzes concluídos |
| `QUITAR_PARCELA` | Pague {n} parcelas de dívida até o vencimento | Tem dívida "eu devo" em aberto | parcelas pagas em dia |

- Dificuldade (fácil, médio, difícil) cresce com o elo; recompensa +100, +200 ou +300 XP
- Sem dados suficientes (usuário novo): `DIAS_ATIVOS` fácil
- Um desafio por mês (já garantido por `@@unique([usuarioId, mes, ano])`); reseta no dia 1 (RN-108)

## ✅ Critérios de Aceite

- Gerado no primeiro acesso do mês ou pelo job diário (`/api/cron/daily`), o que vier primeiro; idempotente
- Progresso recalculado nos eventos relevantes e no job; concluído uma única vez, com XP e notificação
- Desafio não concluído no fim do mês fica no histórico como "não concluído", sem penalidade
- Testes de cada modelo, da escolha e do reset

## 🔗 Sub-issues

- PULSO-TASK-263

## 📋 Resumo

### ✅ Concluído
- 8 modelos de desafio por regras (sem IA), dificuldade pelo elo, XP 100/200/300, sem repetir o modelo do mês anterior
- Geração idempotente, progresso por evento, fechamento do mês (`NAO_CONCLUIDO` sem penalidade) e job diário
- `GET /api/gamification/desafios` e `desafio` no resumo
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-019/PULSO-FEAT-106-desafios-mensais/`

### ⏳ Pendente
- Nada
