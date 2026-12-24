# [EPIC] Relatórios Financeiros — rollup Hyperion

> **Formato:** cards em `Hyperion/.github/cards/` (layout nested-by-parent) · este arquivo é leitura humana.
> **Propósito:** spec de implementação — cards em `Backlog` alinhados à arquitetura alvo do Pulso.

## Hierarquia

| Nível | ID | Título |
|-------|-----|--------|
| Epic | PULSO-EPIC-018 | Relatórios Financeiros |
| Feature | PULSO-FEAT-100 | API de relatórios (agregações por período) |
| Feature | PULSO-FEAT-101 | Tela de Relatórios (/reports) |
| Feature | PULSO-FEAT-102 | Exportação de relatórios (PDF, Excel e CSV) |
| Task | PULSO-TASK-239–253 | API, tela, exportações e requisitos |

---

﻿---
card_id: "PULSO-EPIC-018"
title: "Relatórios Financeiros"
status: "Done"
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

**Refs:** RF-067 · RF-068 (reescrito) · RF-069 · RF-070 · RF-071 · RF-072 · RF-205 a RF-208 (novos, ver PULSO-TASK-253)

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

## 🔗 Sub-issues

- PULSO-FEAT-100
- PULSO-FEAT-101
- PULSO-FEAT-102
- PULSO-TASK-253

## 📋 Resumo

### ✅ Concluído
- Escopo e decisões do PO definidos; protótipo aprovado
- API de relatórios (FEAT-100), tela `/reports` (FEAT-101) e exportação em PDF, Excel e CSV (FEAT-102)
- Requisitos atualizados (TASK-253): RF-067..072 e RF-205..208 entregues; spec BDD do épico em `plans/specs/PULSO-EPIC-018/spec.bdd.md`
- Code review da exportação (FEAT-102): 13 achados, todos tratados nas PRs #655 e #656 (3 altos, 6 médios e 4 baixos; DEV-1-03, DEV-2-03 e DEV-2-07 parciais, depois fechados: cancelamento da exportação ao sair da tela, quebra de palavras longas no PDF e testes do carregamento sob demanda e do link do Dashboard, FEAT-101 cenário 19 e FEAT-102 cenários 13 a 15)

---
---
card_id: "PULSO-FEAT-100"
title: "API de relatórios (agregações por período)"
status: "Done"
type: "Feature"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-018"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "API"
  - "Regra de Negócio"
---

# [FEATURE] API de relatórios (agregações por período)

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-018. Hoje só existe a agregação do Dashboard (`dashboardService.js`), presa ao mês. Os relatórios precisam de períodos maiores, comparativo com o período anterior e métricas novas.

## 📝 Descrição

Como usuário, eu quero que a API me entregue os números do relatório já calculados para o período escolhido, para que a tela e as exportações mostrem dados consistentes.

## 🔌 Contrato

### Período (comum a todos os endpoints)

| Query | Valores | Padrão |
|-------|---------|--------|
| `periodo` | `mes` · `3m` · `6m` · `12m` · `ano` | `mes` |
| `mes` | `YYYY-MM` (fim da janela para `mes`/`3m`/`6m`/`12m`) | mês atual em America/Sao_Paulo |
| `ano` | `YYYY` (só com `periodo=ano`) | ano atual |

**Período anterior** (para comparativo e "categoria que mais cresceu"): janela de mesmo tamanho imediatamente antes (mês anterior; 3/6/12 meses anteriores; ano anterior).

### `GET /api/reports/resumo`

```json
{
  "periodo": { "tipo": "mes", "inicio": "2026-12-01", "fim": "2026-12-31", "rotulo": "Dezembro/2026", "anterior": { "inicio": "2026-11-01", "fim": "2026-11-30", "rotulo": "Novembro/2026" } },
  "comparativo": {
    "receitas": { "atual": "5480.00", "anterior": "5074.07", "variacaoPercentual": 8.0 },
    "despesas": { "atual": "3965.00", "anterior": "4087.63", "variacaoPercentual": -3.0 },
    "saldo": { "atual": "1515.00", "anterior": "1315.00", "variacaoValor": "200.00" }
  },
  "serieMensal": [{ "mes": "2026-07", "receitas": "5800.00", "despesas": "4100.00", "saldo": "1700.00", "saldoAcumulado": "9800.00" }],
  "gastosPorRecurso": [{ "recurso": "DINHEIRO", "valor": "2430.00", "percentual": 41.0 }],
  "maioresGastos": [{ "id": "…", "descricao": "Aluguel", "valor": "1200.00", "data": "2026-12-05", "recurso": "DINHEIRO", "categoria": { "id": "…", "nome": "Moradia", "cor": "#8B5CF6", "icone": "House" } }],
  "metricas": {
    "mediaDiaria": "132.00",
    "diaMaisCaro": { "data": "2026-12-05", "total": "1456.00" },
    "categoriaQueMaisCresceu": { "categoria": { "id": "…", "nome": "Alimentação", "cor": "#EC4899", "icone": "Utensils" }, "variacaoValor": "180.00", "variacaoPercentual": 12.0 }
  },
  "categoriasDisponiveis": [{ "id": "…", "nome": "Alimentação", "cor": "#EC4899", "icone": "Utensils", "total": "890.00" }]
}
```

### `GET /api/reports/categorias/:categoriaId`

Série mensal de despesas de uma categoria na mesma janela do gráfico, com total, média mensal e variação contra o período anterior. `404` se a categoria não for do usuário.

### `GET /api/reports/transacoes`

Todas as transações do período (sem paginação, limite de 10.000) para as exportações, com categoria, recurso, tags e tipo. Acima do limite: `422` com mensagem orientando reduzir o período.

## ✅ Critérios de Aceite

- Endpoints protegidos por `authMiddleware`; só dados do usuário autenticado
- Sem `periodo`/`mes`, devolve o mês atual no fuso de São Paulo
- Parâmetros inválidos retornam `400` com mensagem clara (padrão `AppError`)
- Transferências não contam como receita/despesa
- Valores monetários como string com 2 casas (padrão do Dashboard)
- Cobertura de testes unitários dos cálculos e de integração das rotas

## 🔗 Sub-issues

- PULSO-TASK-239
- PULSO-TASK-240
- PULSO-TASK-241
- PULSO-TASK-242
- PULSO-TASK-243

## 📋 Resumo

### ✅ Concluído
- Contrato definido
- Implementação e testes (TASK-239 a 243)
- No `saldo` do comparativo também vai `variacaoPercentual`; `categoriaQueMaisCresceu` traz `atual` e `anterior`; a análise por categoria traz `atual`, `anterior` e `variacaoPercentual`

### ⏳ Pendente
- Nada

---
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

- Botão "Exportar" (PDF, Excel e CSV) entregue na PULSO-FEAT-102

---
﻿---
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

---
---
card_id: "PULSO-TASK-239"
title: "Rotas, validação e resolução de período dos relatórios"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-100"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "API"
---

# [TASK] Rotas, validação e resolução de período dos relatórios

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-100. Base para as demais tasks da API: rotas, schema de query e a função que transforma `periodo`/`mes`/`ano` em janelas de datas.

## 🛠️ Implementação

### `api/src/routes/reportRoutes.js` (NOVO — CRIAR)
Seguir padrão de: `api/src/routes/dashboardRoutes.js`
- `GET /resumo`, `GET /categorias/:categoriaId`, `GET /transacoes`, todos com `authMiddleware` e `validateMiddleware`

### `api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- Registrar `router.use('/reports', reportRoutes)`

### `api/src/controllers/reportController.js` (NOVO — CRIAR)
Seguir padrão de: `api/src/controllers/dashboardController.js`
- `obterResumo`, `obterAnaliseCategoria`, `listarTransacoesExportacao`

### `api/src/schemas/reportSchemas.js` (NOVO — CRIAR)
Seguir padrão de: `api/src/schemas/transactionSchemas.js`
- `periodo` ∈ `mes|3m|6m|12m|ano` (padrão `mes`), `mes` = `YYYY-MM`, `ano` = `YYYY`, `categoriaId` UUID

### `api/src/services/reportPeriodService.js` (NOVO — CRIAR)
- `resolverPeriodo({ periodo, mes, ano })` → `{ tipo, inicio, fim, rotulo, meses: ['YYYY-MM', …], anterior: { inicio, fim, rotulo, meses } }`
- Janela do gráfico (`mesesGrafico`): para `mes` = últimos 6 meses até o mês escolhido; para intervalos = os meses do próprio intervalo
- Usar `monthUtils.intervaloDoMesNoFuso` e `mesAtualString` (America/Sao_Paulo)

## ✅ Critérios de Aceite

- Sem query: mês atual no fuso de São Paulo
- `periodo=3m&mes=2026-12` → out/2026 a dez/2026; anterior → jul/2026 a set/2026
- `periodo=ano&ano=2026` → jan a dez/2026; anterior → 2025
- Query inválida → `400` com mensagem em pt-BR
- Testes unitários de `resolverPeriodo` cobrindo virada de ano e todos os tipos

## 📋 Resumo

### ✅ Concluído
- `reportRoutes.js` (montado em `/api/reports`), `reportController.js` e `reportSchemas.js` (Zod 4)
- `reportPeriodService.js`: `resolverPeriodo` (janela, anterior e gráfico) e `diasConsiderados`
- Testes em `tests/unit/services/reportPeriodService.test.js`

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-240"
title: "Comparativo, receitas x despesas e gastos por recurso"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-100"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Comparativo, receitas x despesas e gastos por recurso

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-100. Primeiros blocos do `GET /api/reports/resumo`.

## 🛠️ Implementação

### `api/src/services/reportService.js` (NOVO — CRIAR)
Seguir padrão de: `api/src/services/dashboardService.js` (`obterSerieReceitasDespesas`, `buildVariacaoPercentual`, `round2`)
- `obterComparativo(usuarioId, periodo)` → receitas, despesas e saldo do período e do anterior, com `variacaoPercentual` (receitas/despesas) e `variacaoValor` (saldo)
- `obterSerieMensal(usuarioId, meses)` → por mês: receitas, despesas, saldo
- `obterGastosPorRecurso(usuarioId, periodo)` → despesas por `TipoRecurso` (`DINHEIRO`, `VA`, `VR`, `VT`, `POUPANCA`), sempre os 5 (zerados quando não houver), com percentual sobre o total

### `api/src/repositories/transactionRepository.js` (EXISTENTE — MODIFICAR)
- Agregações com `groupBy`/`aggregate` do Prisma por mês, tipo e recurso, sem carregar transação a transação

## 📐 Regras de Negócio

- Receita = `RECEITA`, despesa = `DESPESA`; `TRANSFERENCIA` fica fora
- Variação percentual com anterior 0 → `null` (a tela mostra "novo")
- Percentuais de recurso somam 100 (arredondamento no maior)

## ✅ Critérios de Aceite

- Números batem com o Dashboard para o mesmo mês
- Testes unitários com mocks do repositório

## 📋 Resumo

### ✅ Concluído
- Comparativo, série mensal e gastos por recurso em `reportService.js`
- Agregação feita no serviço a partir de uma única busca da janela (o Prisma não agrupa por mês sem SQL cru); `transactionRepository.js` não precisou mudar
- Conferido no banco local: receitas e despesas de nov/2026 e dez/2026 iguais às do Dashboard

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-241"
title: "Evolução do saldo, maiores gastos e métricas rápidas"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-100"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] Evolução do saldo, maiores gastos e métricas rápidas

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-100. Completa o payload do `GET /api/reports/resumo`.

## 🛠️ Implementação

### `api/src/services/reportService.js` (EXISTENTE após TASK-240 — MODIFICAR)
- `saldoAcumulado` em cada item de `serieMensal`: soma de receitas − despesas de **todas** as transações até o fim daquele mês
- `obterMaioresGastos(usuarioId, periodo, limite = 5)` → despesas ordenadas por valor desc, com categoria (nome, cor, ícone) e recurso
- `obterMetricas(usuarioId, periodo)`:
  - `mediaDiaria` = despesas do período ÷ dias considerados
  - `diaMaisCaro` = dia com maior soma de despesas (data + total)
  - `categoriaQueMaisCresceu` = categoria com maior aumento **em R$** de despesa contra o período anterior, com `variacaoPercentual`
- `categoriasDisponiveis` = categorias de despesa com gasto na janela do gráfico, ordenadas por total

## 📐 Regras de Negócio

- Dias considerados na média: período passado = todos os dias; período que inclui hoje = até hoje
- Empate no dia mais caro: o mais recente
- Nenhuma categoria cresceu → `categoriaQueMaisCresceu: null` (a tela mostra "Nenhuma categoria cresceu")
- Período sem despesas → `maioresGastos: []`, `mediaDiaria: "0.00"`, `diaMaisCaro: null`

## ✅ Critérios de Aceite

- Testes unitários cobrindo as regras acima

## 📋 Resumo

### ✅ Concluído
- Saldo acumulado (inclui o ajuste de saldo da importação, como o Dashboard), maiores gastos, métricas e categorias disponíveis

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-242"
title: "Análise por categoria e lista de transações para exportação"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-100"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "API"
---

# [TASK] Análise por categoria e lista de transações para exportação

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-100. Endpoints de apoio da tela (bloco 6) e das exportações (PULSO-FEAT-102).

## 🛠️ Implementação

### `api/src/services/reportService.js` (MODIFICAR)
- `obterAnaliseCategoria(usuarioId, categoriaId, periodo)` → `{ categoria, serie: [{ mes, valor }], total, mediaMensal, variacaoPercentual }` na janela do gráfico
- `listarTransacoesExportacao(usuarioId, periodo)` → transações do período com categoria, recurso, tipo e tags, ordenadas por data

## 📐 Regras de Negócio

- Categoria de outro usuário ou inexistente → `404`
- Exportação limitada a 10.000 transações; acima disso → `422` "Período grande demais para exportar. Escolha um intervalo menor."
- Transferências entram na lista de exportação (tipo identificado), mas não nos totais

## ✅ Critérios de Aceite

- Testes unitários e de integração das duas rotas

## 📋 Resumo

### ✅ Concluído
- `GET /api/reports/categorias/:categoriaId` (404 via `categoryRepository.buscarPorId`) e `GET /api/reports/transacoes` (422 acima de 10.000)

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-243"
title: "Testes de integração e contrato da API de relatórios"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-100"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "QA / Testes"
---

# [TASK] Testes de integração e contrato da API de relatórios

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-100. Garantir que o contrato da feature não quebre a tela.

## 🛠️ Implementação

### `api/tests/integration/reportRoutes.test.js` (NOVO — CRIAR)
Seguir padrão dos testes em `api/tests/integration/`
- 401 sem token; 400 com query inválida; 200 com as chaves do contrato
- Isolamento: usuário A não vê dados do usuário B

### `api/tests/unit/services/reportService.test.js` (NOVO — CRIAR)
- Cenários de mês com e sem dados, virada de ano, recurso zerado e categoria nova

### Spec BDD
- Movida para PULSO-TASK-253 (escrita uma vez para o épico inteiro)

## ✅ Critérios de Aceite

- `npx jest` verde e lint da API com 0 erros

## 📋 Resumo

### ✅ Concluído
- `tests/integration/reportRoutes.test.js` (401, 400, 404, 422 e repasse do usuário do token)
- `tests/unit/services/reportService.test.js` (comparativo, série, recursos, métricas, vazio, mês em andamento, 404, 422)
- Suíte completa da API verde (1.024 testes) e lint sem erros

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-244"
title: "Serviço, hook e seletor de período da tela de relatórios"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-101"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
---

# [TASK] Serviço, hook e seletor de período da tela de relatórios

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Esqueleto da página: busca de dados, estado do período e cabeçalho.

## 🛠️ Implementação

### `web/src/services/reportService.js` (EXISTENTE, vazio — MODIFICAR)
Seguir padrão de: `web/src/services/dashboardService.js`
- `obterResumo(params, { signal })`, `obterAnaliseCategoria(categoriaId, params, { signal })`, `listarTransacoesExportacao(params, { signal })`

### `web/src/hooks/useReports.js` (EXISTENTE, vazio — MODIFICAR)
- Estado `{ periodo, mes, ano }` (padrão: `mes` atual), carregamento, erro, `recarregar`; cancela a requisição anterior ao trocar o período (`AbortController`)

### `web/src/components/features/reports/ReportPeriodFilter.jsx` (NOVO — CRIAR)
- Dropdown "Mês específico (Dezembro/2026)" com navegação de mês e opções "Últimos 3 meses", "Últimos 6 meses", "Últimos 12 meses" e "Ano"
- Reaproveitar o seletor de mês já usado no Calendário/Transações quando possível

### `web/src/pages/Reports.jsx` (EXISTENTE, vazio — MODIFICAR)
- Cabeçalho "Relatórios" + "Analise sua evolução financeira" + filtro; grid dos blocos

### `web/src/styles/reports.css` (NOVO — CRIAR) e import em `main.jsx`

## ✅ Critérios de Aceite

- Abrir `/reports` mostra o mês atual
- Trocar período dispara uma única requisição e atualiza todos os blocos
- O período fica na URL (`?periodo=3m&mes=2026-12`) para recarregar/compartilhar

## 📋 Resumo

### ✅ Concluído
- `reportService` (3 chamadas com `signal`), hook `useReports` (filtro na URL, cancelamento da requisição anterior, `recarregar`) e `reports.css`
- Filtro `ReportPeriodFilter`: abas Mês/3M/6M/12M/Ano, setas de navegação e grade de meses/anos (em vez do dropdown previsto, após feedback de UX do PO)
- Página criada como `pages/ReportsPage.jsx` (o `Reports.jsx` vazio foi removido) e registrada em `App.jsx`

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-245"
title: "Blocos: comparativo, receitas x despesas e gastos por recurso"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-101"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Blocos: comparativo, receitas x despesas e gastos por recurso

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Blocos 1 e 2 do protótipo.

## 🛠️ Implementação

### `web/src/components/features/reports/ReportComparisonCards.jsx` (NOVO — CRIAR)
- 3 cards (Receitas verde, Despesas vermelho, Saldo roxo) com ícone, valor, variação com seta e "vs período anterior"; tooltip (ⓘ) explicando com qual período compara

### `web/src/components/features/reports/MonthComparisonChart/MonthComparisonChart.jsx` (EXISTENTE, vazio — MODIFICAR)
Seguir padrão de: `web/src/components/features/dashboard/DashboardIncomeExpenseChart.jsx` (Recharts + tooltip customizado)
- Barras agrupadas Receitas x Despesas por mês, eixo em R$ abreviado

### `web/src/components/features/reports/ReportResourceChart.jsx` (NOVO — CRIAR)
- Barras horizontais Dinheiro, VA, VR, VT, Poupança com valor e % à direita; cores dos badges de recurso existentes

## ✅ Critérios de Aceite

- Variação `null` mostra "novo" em vez de %
- Tooltips dos gráficos com o estilo padrão (tokens `--ds-color-tooltip-*`)
- Testes de renderização com dados e sem dados

## 📋 Resumo

### ✅ Concluído
- `ReportComparisonCards` (variação em % para receitas e despesas, em R$ para o saldo; "Novo" quando não há base), `MonthComparisonChart` (mês escolhido em destaque, totais no topo, tooltip com saldo) e `ReportResourceChart` (recursos ordenados, "Sem gastos" quando zerado)
- Poupança ganhou o token `--ds-resource-poupanca` (claro e escuro)

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-246"
title: "Blocos: evolução do saldo e maiores gastos do período"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-101"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Blocos: evolução do saldo e maiores gastos do período

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Blocos 3 e 4 do protótipo.

## 🛠️ Implementação

### `web/src/components/features/reports/BalanceEvolutionChart/BalanceEvolutionChart.jsx` (EXISTENTE, vazio — MODIFICAR)
- Área com gradiente roxo + pontos; seletor "Exibir: Saldo do mês / Saldo acumulado"; linha de referência tracejada no zero; trecho negativo em vermelho

### `web/src/components/features/reports/ReportTopExpenses.jsx` (NOVO — CRIAR)
- Tabela top 5: posição, ícone da categoria + descrição, valor, badge da categoria, data `dd/MM`; vira lista em cards no mobile
- "Ver todos os gastos" → `/transactions?tipo=DESPESA&inicio=…&fim=…`

### `web/src/pages/TransactionsPage.jsx` (EXISTENTE — MODIFICAR)
- Ler `tipo`, `inicio` e `fim` da URL (`useSearchParams`) para aplicar os filtros iniciais; sem parâmetros, comportamento atual inalterado

## ✅ Critérios de Aceite

- Alternar o modo do saldo não faz nova requisição (os dois vêm no resumo)
- Link "Ver todos os gastos" abre Transações já filtrada
- Testes do gráfico (modo) e da tabela (vazio e com dados)

## 📋 Resumo

### ✅ Concluído
- `BalanceEvolutionChart` com alternância "Do mês"/"Acumulado" sem nova requisição, linha em R$ 0 e trecho negativo em vermelho
- `ReportTopExpenses` em lista compacta (posição, ícone, categoria, data, recurso e barra proporcional) e link "Ver todos" para `/transactions?tipo=DESPESA&inicio=&fim=`
- `TransactionsPage` lê `tipo`, `inicio` e `fim` da URL (`filtrosTransacaoFromSearchParams`); sem parâmetros, o comportamento não muda

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-247"
title: "Blocos: métricas rápidas e análise por categoria"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-101"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Blocos: métricas rápidas e análise por categoria

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Blocos 5 e 6 do protótipo.

## 🛠️ Implementação

### `web/src/components/features/reports/ReportQuickMetrics.jsx` (NOVO — CRIAR)
- 3 cards: "Média diária" (R$ X/dia), "Dia mais caro" (Dia 5 — R$ 1.456), "Categoria que mais cresceu" (Alimentação +12%) com texto de apoio

### `web/src/components/features/reports/ReportCategoryAnalysis.jsx` (NOVO — CRIAR)
- Select com `categoriasDisponiveis` (ícone + cor), padrão = categoria com maior gasto
- Barras mensais na cor da categoria + total, média mensal e variação
- Busca `GET /api/reports/categorias/:id` ao trocar a categoria (cancela a anterior)

### `web/src/components/features/reports/CategoryPieChart/` (EXISTENTE, vazio — APAGAR)
- Pizza descartada pelo PO (RF-068 reescrito)

## ✅ Critérios de Aceite

- Sem categorias com gasto: estado vazio no bloco 6
- Métrica sem valor (`null`) mostra texto amigável
- Testes dos dois componentes

## 📋 Resumo

### ✅ Concluído
- `ReportQuickMetrics` (média diária, dia mais caro e categoria que mais cresceu, com texto amigável quando não há valor)
- `ReportCategoryAnalysis`: select com ícone, cor e total; barras mensais com o período em destaque; total, média/mês e variação; busca sob demanda com cancelamento e "Tentar novamente"
- `CategoryPieChart/` e `MonthlyReport/` removidos (pizza descartada pelo PO)

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-248"
title: "Estados, responsividade, temas e testes da tela de relatórios"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-101"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
  - "Acessibilidade"
  - "QA / Testes"
---

# [TASK] Estados, responsividade, temas e testes da tela de relatórios

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-101. Acabamento e qualidade da tela.

## ✅ Critérios de Aceite

- **Estados:** skeleton por bloco no carregamento; vazio "Sem movimentações neste período"; erro com "Tentar novamente"
- **Responsivo:** grid de 2 colunas ≥ 1024 px; uma coluna abaixo; tabela de maiores gastos vira lista; sem rolagem horizontal da página
- **Temas:** conferido nos modos claro e escuro (prints no PR)
- **Acessibilidade:** headings por bloco, `aria-label` com resumo textual em cada gráfico, foco visível no filtro e nos botões
- **Placeholders:** nenhum arquivo de 0 bytes em `components/features/reports` (apagar `*.styles.jsx` vazios e `MonthlyReport/` se não forem usados); incluir `'reports'` e `pages/Reports.jsx`, `hooks/useReports.js`, `services/reportService.js` em `web/tests/unit/legacyEmptyFiles.test.js` (EXISTENTE — MODIFICAR)
- **Testes:** `web/tests/unit/pages/reportsPage.test.jsx` (NOVO — CRIAR) com período padrão, troca de período e estados
- `npx vitest run`, `npm run lint` (0 erros) e `npm run build` verdes

## 📋 Resumo

### ✅ Concluído
- Estados por bloco (carregando, vazio, erro com "Tentar novamente"), layout responsivo (3, 2 e 1 colunas), temas claro e escuro conferidos e `prefers-reduced-motion`
- Testes: `reportsPage.test.jsx`, `reportPeriodFilter.test.jsx`, `reportUtils.test.js`, `transactionFilters.test.js` (+3) e `legacyEmptyFiles.test.js` (hooks, service e páginas de relatórios); 381 testes verdes, lint sem erros e build ok
- Spec BDD da feature em `plans/specs/PULSO-EPIC-018/PULSO-FEAT-101-tela-de-relatorios/` e code review em `audits/results/code-review/dev-fase-2-frontend-relatorios.md`

### ⏳ Pendente
- Os stubs `ExportCSVButton/` e `ExportPDFButton/` (0 bytes) ficam para a PULSO-FEAT-102; por isso o módulo `reports` ainda não entra na lista de pastas sem arquivos vazios
- Polimento do review (DEV-2-04 a DEV-2-08), se o PO quiser

---
---
card_id: "PULSO-TASK-249"
title: "Exportação em PDF com template do Pulso"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-102"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Exportação em PDF com template do Pulso

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-102. PDF "arrumadinho" do período selecionado, gerado no navegador.

## 🛠️ Implementação

### `web/src/components/features/reports/ReportExportMenu.jsx` (NOVO — CRIADO)
- Item "Relatório em PDF"; `import('@react-pdf/renderer')` só no clique; estado "Exportando…" e toast de sucesso/erro
- Substitui o stub vazio `ExportPDFButton/` (removido)

### `web/src/utils/reports/reportPdfDocument.jsx` (NOVO — CRIADO)
- Capa: nome Pulso, "Relatório financeiro", período, nome do usuário e data de geração
- Comparativo (3 cards) + métricas rápidas + gráfico receitas x despesas
- Saldo do mês e saldo acumulado como imagem + gastos por recurso
- Maiores gastos + gastos por categoria
- Rodapé com número da página; paleta roxa do Pulso em fundo claro (impressão)

### `web/src/utils/reports/reportChartImages.js` (NOVO — CRIADO)
- Gráficos desenhados em SVG com paleta clara fixa → PNG via canvas (2×); compartilhado com o Excel

## ✅ Critérios de Aceite

- Arquivo `pulso-relatorio-YYYY-MM.pdf` (intervalos: `pulso-relatorio-YYYY-MM_a_YYYY-MM.pdf`)
- Valores em R$ pt-BR, iguais aos da tela
- O bundle inicial não cresce (import dinâmico conferido no build)

## 📋 Resumo

### ✅ Concluído
- PDF A4 gerado no navegador, conferido com dados reais (3 páginas, gráficos nítidos, paginação)
- Chunk `react-pdf.browser` separado do bundle inicial

### ⚠️ Desvios
- Em vez da análise da categoria selecionada, o PDF traz a tabela de gastos por categoria
- Sinal de menos tipográfico (−) trocado por hífen no PDF (a fonte Helvetica padrão não tem o caractere)

---
---
card_id: "PULSO-TASK-250"
title: "Exportação em Excel com aba de resumo e abas de tabelas"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-102"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
---

# [TASK] Exportação em Excel com aba de resumo e abas de tabelas

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-102. Decisão do PO: Excel (`.xlsx`) com a primeira aba de resumo/gráficos e as demais com tabelas organizadas.

## 🛠️ Implementação

### `web/package.json` (EXISTENTE — MODIFICAR)
- Adicionar `exceljs` (suporta estilos e imagens); carregado com `import('exceljs')` só no clique

### `web/src/utils/reports/reportXlsxWorkbook.js` (NOVO — CRIAR)
- **Resumo:** logo, período, comparativo, métricas, gastos por recurso e gráficos nativos do Excel (`xlsxNativeCharts.js`)
- **Transações:** data, descrição, tipo, categoria, recurso, valor, tags
- **Receitas x Despesas**, **Gastos por recurso**, **Evolução do saldo**, **Maiores gastos**, **Categorias**
- Cabeçalho roxo com texto branco, formato `R$ #.##0,00`, datas `dd/mm/aaaa`, primeira linha congelada, autofiltro e larguras ajustadas

### `web/src/components/features/reports/ReportExportMenu.jsx` (NOVO — CRIAR)
- Área "Exportar relatório" com PDF, Excel e CSV (substitui o par de botões soltos do protótipo)

## ✅ Critérios de Aceite

- Abre sem aviso no Excel e no LibreOffice
- Arquivo `pulso-relatorio-YYYY-MM.xlsx`
- Transações vêm de `GET /api/reports/transacoes`; erro 422 mostra a mensagem da API

## 📋 Resumo

### ✅ Concluído
- `exceljs` ^4.4.0 adicionado; chunk `exceljs.min` separado, carregado só no clique
- Planilha com 7 abas conferida com dados reais (523 transações, 2 imagens no Resumo); relida pelo próprio ExcelJS nos testes
- Menu "Exportar" no cabeçalho de `/reports` (PDF, Excel, CSV) com navegação por teclado; ocupa a largura toda no celular
- Resumo refeito (PR #655): logo do Pulso, cartões espaçados e tabelas delimitadas; gráficos viraram **gráficos nativos do Excel** (interativos, ligados às abas de dados) no lugar dos PNGs, injetados por `xlsxNativeCharts.js`
- Corrigido bug do ExcelJS (IDs de imagem duplicados) que trocava a logo de lugar no Excel Web

### ⚠️ Desvios
- `npm audit` acusa `unzipper` (só leitura de xlsx, não usado) e `uuid` como dependências transitivas do `exceljs`; correção só com `--force`

---
---
card_id: "PULSO-TASK-251"
title: "Exportação das transações em CSV"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-102"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
---

# [TASK] Exportação das transações em CSV

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-102. CSV simples das transações do período, para quem quer importar em outra ferramenta.

## 🛠️ Implementação

### `web/src/utils/reports/reportCsv.js` (NOVO — CRIADO)
- Serializador próprio a partir de `GET /api/reports/transacoes`; item "Transações em CSV" do `ReportExportMenu`
- Substitui o stub vazio `ExportCSVButton/` (removido)

## 📐 Regras de Negócio

- Separador `;`, UTF-8 com BOM, vírgula decimal (abre certo no Excel pt-BR)
- Colunas: Data; Descrição; Tipo; Categoria; Recurso; Valor; Tags
- Arquivo `pulso-transacoes-YYYY-MM.csv`

## ✅ Critérios de Aceite

- Acentos corretos ao abrir no Excel
- Período sem transações → toast "Nada para exportar neste período"

## 📋 Resumo

### ✅ Concluído
- CSV com BOM, `;`, vírgula decimal e as 7 colunas; transferência como "Origem → Destino"
- Proteção contra *CSV injection* (texto iniciado por `=`, `+`, `-`, `@` ganha `'`)

### ⚠️ Desvios
- Sem `papaparse`: a versão instalada tem aviso de segurança no `npm audit` e o formato é simples o bastante para um serializador próprio

---
---
card_id: "PULSO-TASK-252"
title: "Testes das exportações de relatório"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-102"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "QA / Testes"
---

# [TASK] Testes das exportações de relatório

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-102.

## 🛠️ Implementação

### `web/tests/unit/utils/reportExports.test.js` (NOVO — CRIAR)
- CSV: cabeçalho, separador, BOM, formato de valor e data
- Excel: nomes e ordem das abas, cabeçalhos, formato de moeda (lendo o buffer gerado com `exceljs`)
- Nomes de arquivo para mês e intervalo

### `web/tests/unit/components/reportExportMenu.test.jsx` (NOVO — CRIAR)
- Loading durante a geração, toast de erro (incl. 422) e import dinâmico mockado

## ✅ Critérios de Aceite

- `npx vitest run` verde

## 📋 Resumo

### ✅ Concluído
- `reportExports.test.js` (13): nomes de arquivo, CSV, escala e SVG dos gráficos, planilha (abas, formatos, ida e volta do buffer) e PDF real com e sem dados
- `reportExportMenu.test.jsx` (7): menu e teclado, desabilitado, CSV, CSV vazio, Excel, PDF e erro 422
- Suíte completa: 87 arquivos / 402 testes verdes

---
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

---
