---
card_id: "PULSO-FEAT-102"
title: "Exportação de relatórios (PDF, Excel e CSV)"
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

# [FEATURE] Exportação de relatórios (PDF, Excel e CSV)

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-018. O PO quer um template "arrumadinho": um PDF do relatório e uma planilha com a primeira aba de gráficos e as outras com tabelas organizadas. CSV não tem abas nem gráficos, então a planilha é **Excel (.xlsx)** e o **CSV** fica só com as transações.

## 📝 Descrição

Como usuário, eu quero baixar meu relatório em PDF e meus dados em Excel e CSV, para guardar, imprimir ou analisar em outra ferramenta.

## 📦 Arquivos gerados

| Formato | Nome | Conteúdo |
|---------|------|----------|
| PDF | `pulso-relatorio-2026-12.pdf` | A4: cabeçalho Pulso + período, comparativo, gráficos (imagem), maiores gastos, métricas, categorias; rodapé com data de geração e paginação |
| Excel | `pulso-relatorio-2026-12.xlsx` | Aba **Resumo** (logo, KPIs, tabelas e gráficos nativos do Excel, interativos) e abas **Transações**, **Receitas x Despesas**, **Gastos por recurso**, **Evolução do saldo**, **Maiores gastos**, **Categorias** |
| CSV | `pulso-transacoes-2026-12.csv` | Transações do período: data, descrição, tipo, categoria, recurso, valor, tags |

Para intervalos, o sufixo vira o intervalo (ex.: `2026-07_a_2026-12`, `2026`).

## ✅ Critérios de Aceite

- Exporta exatamente o período selecionado na tela
- Bibliotecas pesadas (`@react-pdf/renderer`, `exceljs`) carregadas só no clique (import dinâmico), sem pesar o bundle inicial
- Botão mostra carregamento e o toast confirma sucesso ou erro
- Excel: cabeçalho roxo do Pulso com texto branco, formato de moeda R$, datas `dd/mm/aaaa`, primeira linha congelada, filtro automático e larguras ajustadas
- CSV abre certo no Excel pt-BR: separador `;`, UTF-8 com BOM, vírgula decimal
- Período sem dados: exporta com a mensagem "Sem movimentações neste período" em vez de falhar

## 🔗 Sub-issues

- PULSO-TASK-249
- PULSO-TASK-250
- PULSO-TASK-251
- PULSO-TASK-252

## 📋 Resumo

### ✅ Concluído
- Formatos e template definidos com o PO
- Botão "Exportar" no cabeçalho de `/reports` com menu PDF, Excel e CSV (teclado e leitor de tela)
- PDF A4 (3 páginas típicas), Excel com 7 abas e CSV pt-BR, conferidos no navegador com dados reais
- `exceljs` e `@react-pdf/renderer` em chunks separados, carregados só no clique
- Spec BDD (13 cenários) e testes Vitest (402 verdes)

### ⚠️ Desvios
- O PDF traz a tabela de gastos por categoria em vez da análise da categoria selecionada na tela
- CSV com serializador próprio (sem `papaparse`) e proteção contra *CSV injection*
- `exceljs` adiciona avisos do `npm audit` em dependências transitivas (`unzipper`, `uuid`); correção só com `--force` e versão antiga
