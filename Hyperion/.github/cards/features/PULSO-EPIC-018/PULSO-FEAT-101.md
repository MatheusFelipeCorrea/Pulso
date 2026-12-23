---
card_id: "PULSO-FEAT-101"
title: "Tela de Relatórios (/reports)"
status: "Done"
type: "Feature"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-018"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [FEATURE] Tela de Relatórios (/reports)

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-018. A rota `/reports` já existe no menu (`config/sidebarNavigation.js`, `config/appRoutes.js`), mas `pages/Reports.jsx` está vazio. Implementar a tela do protótipo do PO consumindo a API da PULSO-FEAT-100.

## 📝 Descrição

Como usuário, eu quero uma tela de relatórios com filtro de período e os blocos de análise, para entender minha evolução financeira sem montar planilha.

## 🧱 Layout (desktop → mobile empilhado)

| Ordem | Bloco | Conteúdo |
|-------|-------|----------|
| Topo | Cabeçalho | "Relatórios" + subtítulo + seletor de período (mês atual por padrão) |
| 1 | Comparativo do período | 3 cards: Receitas, Despesas e Saldo, com variação contra o período anterior |
| 2 | Receitas x Despesas | Barras agrupadas por mês |
| 2 | Gastos por recurso | Barras horizontais: Dinheiro, VA, VR, VT, Poupança, com valor e % |
| 3 | Evolução do saldo | Área/linha com seletor "Saldo do mês" / "Saldo acumulado" e linha de zero |
| 4 | Maiores gastos do período | Tabela top 5 (#, descrição com ícone, valor, categoria em badge, data) + "Ver todos os gastos" |
| 5 | Métricas rápidas | Média diária, dia mais caro, categoria que mais cresceu |
| 6 | Análise por categoria | Select de categoria + barras mensais da categoria |
| 7 | Exportar | Botões PDF, Excel e CSV (PULSO-FEAT-102) |

## ✅ Critérios de Aceite

- Ao abrir, mostra o **mês atual**; trocar o período recarrega todos os blocos
- Seletor de período com "Mês específico" (navegação por mês) e "Últimos 3/6/12 meses" e "Ano"
- Cada bloco tem estado de carregamento, vazio ("Sem movimentações neste período") e erro com "Tentar novamente"
- Variações com seta e cor: receita subindo = verde; despesa subindo = vermelho; saldo pela direção
- "Ver todos os gastos" abre `/transactions` com despesas do período
- Funciona nos modos claro e escuro, usa o `Tooltip` padrão e os badges de categoria/recurso existentes
- Responsivo: blocos empilham abaixo de 1024 px; gráficos com rolagem horizontal quando não couberem
- Acessível: títulos de seção como headings, gráficos com resumo textual (`aria-label`) e foco visível
- Testes Vitest da página e dos componentes principais

## 🔗 Sub-issues

- PULSO-TASK-244
- PULSO-TASK-245
- PULSO-TASK-246
- PULSO-TASK-247
- PULSO-TASK-248

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado pelo PO
- Tela `/reports` com filtro de período (abas, setas e grade), comparativo, receitas x despesas, gastos por recurso, evolução do saldo, métricas, análise por categoria e maiores gastos
- Estados, responsivo (3/2/1 colunas), temas claro e escuro, acessibilidade e testes Vitest (381 verdes)
- Spec BDD (19 cenários) e code review sem bloqueadores

### ⏳ Pendente
- Botões de exportação (PDF, Excel e CSV) — PULSO-FEAT-102
