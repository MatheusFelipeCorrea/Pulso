---
card_id: "PULSO-FEAT-117"
title: "Previsão de fechamento, anomalias e impacto nas metas"
status: "Done"
type: "Feature"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-013"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Previsão de fechamento, anomalias e impacto nas metas

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-013. Camada de análise que enriquece o painel: como o mês deve fechar, o que fugiu do padrão, quais assinaturas se repetem e o que cada sugestão muda nas metas. Inclui o seletor de mês e a evolução do score.

**Refs:** RF-224 · RF-225 · RF-226 · RF-143 · RN-128 · RN-185

## 📝 Descrição

Como usuário, eu quero saber como meu mês vai fechar e o que está fora do normal, para corrigir a rota antes do fim.

## ✅ Critérios de Aceite

### Cenário 1 — Previsão de fechamento (mês corrente)
**Quando** o usuário abre o mês atual,  
**Então** vê despesas e saldo previstos para o último dia, calculados pelo ritmo de gastos até hoje mais as recorrências ainda pendentes do mês (nunca pela IA, RN-185).

### Cenário 2 — Anomalias
- `CATEGORIA_ACIMA`: gasto da categoria acima da média + 2 desvios dos meses anteriores (e pelo menos R$ 50)
- `POSSIVEL_DUPLICIDADE`: duas despesas com mesma descrição, valor e recurso em até 2 dias
- `GASTO_ATIPICO`: uma despesa com pelo menos 3× a média da categoria (e pelo menos R$ 100)
- No máximo 5 itens; o texto diz "possível" e nunca acusa (RN-185)

### Cenário 3 — Assinaturas e recorrências
**Dado** despesas com a mesma descrição normalizada em 3 ou mais meses seguidos e valores dentro de ±10%,  
**Então** o painel lista cada uma com valor médio, última cobrança, próxima data prevista e custo anual, e soma o total mensal.

### Cenário 4 — Impacto nas metas
**Dado** metas ativas e sugestões com economia estimada,  
**Então** o painel mostra, para até 3 metas, em quantos meses cada uma sai no ritmo atual e em quantos com a economia, ou seja, quanto tempo seria antecipado.

### Cenário 5 — Mês e evolução do score
- Seletor com os últimos 12 meses; meses fechados ficam só para leitura
- Gráfico com a evolução do score dos últimos 30 dias (`historico_score`)
- Mês sem movimento mostra estado vazio explicativo

## 🔗 Sub-issues

- PULSO-TASK-284
- PULSO-TASK-285

## 📋 Resumo

### ✅ Concluído
- Previsão de fechamento do mês, anomalias e assinaturas, impacto nas metas, seletor de mês e evolução do score em 30 dias
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-013/`

### ⏳ Pendente
- Nada
