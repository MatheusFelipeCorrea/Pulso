---
card_id: "PULSO-TASK-393"
title: "API: Avisos e proteções extras da conta"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-152"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Avisos e proteções extras da conta

> **Contexto:** Feature PULSO-FEAT-152 · Épico PULSO-EPIC-001 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/authService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/authController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/authRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/authRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/authSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Aplicativo autenticador, email como reserva e 8 códigos de uso único guardados como hash
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve avisar por email sobre acesso em um aparelho novo (RF-310)
- [x] Limite de tentativas por conta (RF-311)
- [ ] O sistema deve oferecer verificação em duas etapas, opcional (RF-312)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
