---
card_id: "PULSO-TASK-642"
title: "API: Cobrar, catálogo, combo e modo feira"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-293"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Cobrar, catálogo, combo e modo feira

> **Contexto:** Feature PULSO-FEAT-293 · Épico PULSO-EPIC-032 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/sideIncomeService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/sideIncomeController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/sideIncomeRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/sideIncomeRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/sideIncomeSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Página pública do catálogo por endereço curto, só com o que o usuário liberar
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder cobrar com uma mensagem pronta e Pix copia e cola (RF-891)
- [ ] O usuário deve poder publicar um catálogo com nome, cor e os itens escolhidos (RF-892)
- [ ] O usuário deve poder montar um combo e ver se o desconto ainda compensa (RF-893)
- [ ] O modo feira deve registrar vendas em poucos toques, calcular o troco e funcionar sem internet (RF-894)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
