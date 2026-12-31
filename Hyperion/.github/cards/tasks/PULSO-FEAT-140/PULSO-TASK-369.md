---
card_id: "PULSO-TASK-369"
title: "API: Comparar, trocar e financiar"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-140"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Comparar, trocar e financiar

> **Contexto:** Feature PULSO-FEAT-140 · Épico PULSO-EPIC-023 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/vehicleService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/vehicleController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/vehicleRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/vehicleRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/vehicleSchemas.js` (NOVO — CRIAR)

**O que fazer**

- As contas de financiamento usam a tabela informada pelo usuário e são refeitas no servidor
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve comparar dois ou mais veículos (que possuo × que pretendo comprar) lado a lado: custo mensal médio, custo por km, depreciação e gasto anual estimado (RF-195)
- [ ] O sistema deve simular a troca de veículo: valor de venda do atual (FIPE) + entrada + financiamento do novo, exibindo o impacto no orçamento mensal (RF-196)
- [ ] O sistema deve permitir vincular a intenção de compra de um veículo a uma meta (RF-142) e ao Planejamento de Compra (RF-135) (RF-197)
- [ ] O sistema deve registrar o financiamento do veículo atual e exibir parcelas, saldo devedor e quanto sobraria vendendo hoje (RF-252)
- [ ] O sistema deve comparar o custo real de ter o veículo com o de usar aplicativo e ônibus (RF-269)
- [ ] O sistema deve permitir informar cotações de seguro e revisão de um veículo antes da compra e usá-las no comparativo (RF-276)
- [ ] O sistema deve registrar a venda do veículo e exibir quanto ele custou no total, da compra à venda (RF-277)
- [ ] O sistema deve considerar transferência, emplacamento e vistoria na simulação de compra e troca (RF-278)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
