---
card_id: "PULSO-TASK-550"
title: "API: Ajustes do planejamento de compra"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-232"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes do planejamento de compra

> **Contexto:** Feature PULSO-FEAT-232 · Épico PULSO-EPIC-010 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/purchasePlanningService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/purchasePlanningController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/purchasePlanningRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/purchasePlanningSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O alerta de renda comprometida deve considerar as parcelas existentes e o item avaliado (RF-669)
- [ ] A sobra média deve usar apenas meses completos com dados, sem ajustes de saldo (RF-671)
- [ ] Sem renda cadastrada, a compra não deve ser classificada como saudável (RF-672)
- [ ] A simulação deve considerar juros do parcelamento e desconto à vista (RF-673)
- [ ] Ao concluir a meta vinculada, o sistema deve perguntar o que fazer com o dinheiro guardado (RF-674)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
