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
