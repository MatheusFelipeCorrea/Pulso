---
card_id: "PULSO-EPIC-018"
title: "Relatórios Financeiros"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
  - "UX / UI"
  - "Analytics"
---

# [EPIC] Relatórios Financeiros

> **Contexto:** a tela `/reports` está no menu, mas `pages/Reports.jsx` e os componentes em `components/features/reports/` são arquivos vazios. Este épico entrega o **Módulo 09 — Relatórios e Histórico** (RF-067 a RF-072) na **Sprint-9**, seguindo o protótipo aprovado pelo PO (tela "Relatórios" com 7 blocos).

**Refs:** RF-067 · RF-068 (reescrito) · RF-069 · RF-070 · RF-071 · RF-072 · RF-205 a RF-208 (novos, ver PULSO-TASK-253) · RF-453–470

> **Revisão dez/2026:** correção das comparações e novas análises, períodos e filtros.

## 🎯 Objetivos

O usuário escolhe um período e enxerga, numa única tela:

1. **Comparativo do período** com o período anterior: receitas, despesas e saldo, com variação
2. **Receitas x Despesas** por mês (barras)
3. **Gastos por recurso**: Dinheiro, VA, VR, VT e Poupança (barras horizontais com valor e %)
4. **Evolução do saldo** (linha/área), alternando entre saldo do mês e saldo acumulado
5. **Maiores gastos do período** (top 5) com atalho "Ver todos os gastos"
6. **Métricas rápidas**: média de gasto diária, dia mais caro e categoria que mais cresceu
7. **Análise por categoria**: o usuário escolhe a categoria e vê a série mensal de gastos
8. **Exportar**: PDF do relatório, Excel (.xlsx) com abas e CSV das transações

## 🧭 Decisões do PO (23/12/2026)

| Tema | Decisão |
|------|---------|
| Filtro de período | Mês específico (padrão: **mês atual**, fuso America/Sao_Paulo) **+ intervalos**: últimos 3, 6 e 12 meses e ano |
| Recursos | Dinheiro, VA, VR, VT **e Poupança** |
| Pizza por categoria (RF-068) | **Não terá pizza.** O RF-068 é reescrito para a análise por categoria em barras |
| Planilha | **Excel (.xlsx)**: aba 1 com resumo e gráficos, demais abas com uma tabela cada. CSV não suporta abas nem gráficos, então fica um **CSV simples só das transações** (RF-072) |
| Quebra | Épico → Features → Tasks |

## 🎭 Telas e fluxos

| Rota / Componente | Tela | Fluxos principais |
|-------------------|------|-------------------|
| `/reports` | Relatórios | Trocar período, ler os 7 blocos, escolher categoria, ver todos os gastos, exportar |
| Botão "Ver todos os gastos" | Transações | Abre `/transactions` filtrado por despesas do período |
| Exportar PDF / Excel / CSV | Download | Gera o arquivo no navegador com o período selecionado |

## 🚫 Fora de escopo

- Gráfico de pizza por categoria (decisão do PO)
- Insights com IA dentro do relatório (Fase 4, EPIC-013)
- Envio do relatório por e-mail ou agendamento
- Relatórios de grupos e viagens (só dados pessoais do usuário)

## ⚠️ Regras gerais

- Transferências (`TipoTransacao.TRANSFERENCIA`) **não** entram como receita nem despesa
- Todos os cálculos de mês usam America/Sao_Paulo (`monthUtils.intervaloDoMesNoFuso`)
- Só dados do usuário autenticado
- Nada pode quebrar nas telas existentes; o que falhar é comentado, não apagado

## 🎨 Protótipo

- Relatórios: `telas/Relatorios.dc.html`
- Escolher período: `telas/Periodo.dc.html`
- Só Alimentação e Lazer, no VR e no cartão: `telas/RlFil.dc.html`
- As datas que você quiser: `telas/RlLivre.dc.html`
- Clicou no gráfico, viu os gastos: `telas/RlLista.dc.html`
- Imposto de Renda: `telas/RlIr.dc.html`
- Exportar: `telas/RlExp.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Relatórios em tela única, sem abas
- Sem relatório por tag

## 🔗 Sub-issues

- PULSO-FEAT-100
- PULSO-FEAT-101
- PULSO-FEAT-102
- PULSO-FEAT-191
- PULSO-FEAT-192
- PULSO-FEAT-193
- PULSO-FEAT-194
- PULSO-FEAT-195
- PULSO-TASK-253

## 📋 Resumo

### ✅ Concluído
- Escopo e decisões do PO definidos; protótipo aprovado
- API de relatórios (FEAT-100), tela `/reports` (FEAT-101) e exportação em PDF, Excel e CSV (FEAT-102)
- Requisitos atualizados (TASK-253): RF-067..072 e RF-205..208 entregues; spec BDD do épico em `plans/specs/PULSO-EPIC-018/spec.bdd.md`
- Code review da exportação (FEAT-102): 13 achados, todos tratados nas PRs #655 e #656 (3 altos, 6 médios e 4 baixos; DEV-1-03, DEV-2-03 e DEV-2-07 parciais, depois fechados: cancelamento da exportação ao sair da tela, quebra de palavras longas no PDF e testes do carregamento sob demanda e do link do Dashboard, FEAT-101 cenário 19 e FEAT-102 cenários 13 a 15)
