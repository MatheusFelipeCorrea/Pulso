---
card_id: "PULSO-TASK-654"
title: "API: Jardim: cadastrar e acompanhar"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-299"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Jardim: cadastrar e acompanhar

> **Contexto:** Feature PULSO-FEAT-299 · Épico PULSO-EPIC-033 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/investmentService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/investmentController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/investmentRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/index.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/investmentRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/investmentSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Aplicações em lotes, com rendimento calculado por dia útil; ações com quantidade e preço médio
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva; incluir as tabelas no download dos dados e na exclusão da conta

## ✅ Critérios de Aceite

- [ ] O usuário deve poder cadastrar CDB, LCI e LCA, Tesouro, ação, fundo imobiliário e outros (RF-917)
- [ ] O sistema deve mostrar quanto vale, quanto rendeu e quanto cai na conta depois do imposto (RF-918)
- [ ] O usuário deve poder registrar aporte e retirada, que mexem no saldo sem contar como gasto (RF-919)
- [ ] Metas e poupança devem aparecer no jardim, sem somar duas vezes (RF-920)
- [ ] O usuário deve poder marcar um valor para regar todo mês, a confirmar (RF-921)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
