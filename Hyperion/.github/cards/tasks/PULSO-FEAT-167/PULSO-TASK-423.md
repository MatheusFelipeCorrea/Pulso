---
card_id: "PULSO-TASK-423"
title: "API: Planejamento dos aportes"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-167"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Planejamento dos aportes

> **Contexto:** Feature PULSO-FEAT-167 · Épico PULSO-EPIC-004 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/metaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/metaController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/metaRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/metaSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O aporte programado cria uma conta a confirmar
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder programar aportes, inclusive quando o salário cair, para confirmar (RF-357)
- [ ] A meta deve indicar se está no ritmo ou atrasada e oferecer aumentar o aporte ou mudar o prazo (RF-358)
- [ ] O sistema deve simular quando a meta será atingida conforme o valor guardado por mês (RF-359)
- [ ] O sistema deve avisar quando as metas somadas pedirem mais do que costuma sobrar (RF-360)
- [ ] No fim do mês, o sistema deve sugerir como distribuir a sobra entre as metas (RF-361)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
