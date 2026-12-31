---
card_id: "PULSO-TASK-375"
title: "API: Espaço: criação, membros e saída"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-143"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Espaço: criação, membros e saída

> **Contexto:** Feature PULSO-FEAT-143 · Épico PULSO-EPIC-024 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/householdService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/householdController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/householdRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/householdRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/householdSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Espaço, membros e papéis em tabelas próprias; pessoa sem conta é um membro sem usuário
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve permitir criar um espaço financeiro compartilhado contínuo (casal ou família) (RF-174)
- [ ] O sistema deve tratar o histórico e as pendências quando alguém sai do espaço (RF-286)
- [ ] O sistema deve permitir escolher e trocar o jeito de organizar: acerto no fim do mês, caixinha comum ou repasse a quem paga (RF-287)
- [ ] O sistema deve oferecer os tipos de espaço casal, família e república (RF-288)
- [ ] O sistema deve permitir adicionar pelo nome uma pessoa sem conta e vinculá-la quando ela entrar (RF-289)
- [ ] Os dados do espaço devem entrar no download e na exclusão da conta, sem apagar o histórico de quem fica (RF-293)
- [ ] Não existe um modo de casal separado para escolher o que a outra pessoa vê: a privacidade vale lançamento por lançamento
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
