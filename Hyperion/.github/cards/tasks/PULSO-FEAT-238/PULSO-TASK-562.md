---
card_id: "PULSO-TASK-562"
title: "API: Confiança na importação"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-238"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Confiança na importação

> **Contexto:** Feature PULSO-FEAT-238 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/importService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/importController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/parsers/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/importSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Cada importação guarda o que criou, para desfazer de uma vez
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve propor conciliar uma linha importada com um lançamento já feito à mão (RF-696)
- [ ] O usuário deve poder ver o histórico e desfazer uma importação (RF-701)
- [ ] O sistema deve reconhecer transferências entre recursos do usuário e pagamento de fatura (RF-705)
- [ ] Ao final da importação, o sistema deve mostrar a diferença entre o saldo do banco e o do Pulso antes de ajustar (RF-714)
- [ ] Nada é gravado sem a confirmação do usuário
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
