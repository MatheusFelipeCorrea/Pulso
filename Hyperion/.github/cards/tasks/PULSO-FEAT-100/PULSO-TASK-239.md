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
