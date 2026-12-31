---
card_id: "PULSO-TASK-584"
title: "API: Complete seu Pulso"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-253"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Complete seu Pulso

> **Contexto:** Feature PULSO-FEAT-253 · Épico PULSO-EPIC-027 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/onboardingService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/onboardingController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/onboardingRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/onboardingSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder cadastrar contas fixas, assinaturas, cartões, parcelamentos e dívidas (RF-796)
- [ ] O onboarding deve oferecer meta, reserva de emergência e orçamento sugerido (RF-798)
- [ ] O usuário deve escolher quando o mês começa (dia 1, por padrão, ou quando recebe) (RF-799)
- [ ] O usuário deve informar com quem divide as despesas (RF-800)
- [ ] O usuário deve poder escolher os módulos que quer ver (RF-801)
- [ ] O usuário deve poder configurar avisos, gamificação, ranking e Google Agenda (RF-802)
- [ ] No aplicativo, o onboarding deve pedir digital, permissões e os apps a ler, sem repetir o que já foi respondido no site (RF-803)
- [ ] A lista "Complete seu Pulso" deve sair do dashboard quando concluída ou dispensada, e continuar acessível nas configurações (RF-809)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
