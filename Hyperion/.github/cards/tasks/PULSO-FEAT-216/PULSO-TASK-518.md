---
card_id: "PULSO-TASK-518"
title: "API: Ajustes da divisão"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-216"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes da divisão

> **Contexto:** Feature PULSO-FEAT-216 · Épico PULSO-EPIC-011 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/expenseSplitService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/expenseSplitController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/expenseSplitRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/expenseSplitSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário não deve aparecer como pessoa a ser cobrada nas próprias divisões (RF-583)
- [ ] Quem pagou a conta deve entrar automaticamente como participante (RF-584)
- [ ] A parte do próprio usuário deve poder ser zero (RF-585)
- [ ] A divisão personalizada deve mostrar quanto falta para fechar o total (RF-586)
- [ ] A divisão deve guardar a categoria escolhida (RF-587)
- [ ] O usuário deve poder registrar uma observação na divisão (RF-589)
- [ ] Remover o texto sobre valores negativos da prévia
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
