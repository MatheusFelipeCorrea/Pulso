---
card_id: "PULSO-TASK-391"
title: "API: Segurança da conta e do acesso"
status: "Done"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-151"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Segurança da conta e do acesso

> **Contexto:** Feature PULSO-FEAT-151 · Épico PULSO-EPIC-001 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/authService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/authController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/routes/authRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/authRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/authSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [x] O login com senha deve usar o email (RF-303)
- [x] O login com Google deve confirmar a conta de mesmo email (RF-304)
- [x] O sistema deve registrar o aceite dos termos com data e versão, inclusive no cadastro pelo Google (RF-305)
- [x] O sistema deve avisar por email quando a senha for redefinida (RF-306)
- [x] O reenvio de verificação não deve revelar se um email tem conta (RF-307)
- [x] Tokens de sessão, verificação e recuperação devem ser guardados apenas como hash (RF-308)
- [x] Ao pedir recuperação de senha, a conta criada só com Google deve receber um email orientando a entrar com o Google (RF-309)
- [x] Cada pessoa só lê e altera os próprios dados
- [x] Entrada validada com Zod e erro com mensagem clara
- [x] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- API, telas atuais e testes entregues em 31/12/2026

### ⏳ Pendente
- Visual novo destas telas no PULSO-EPIC-028
