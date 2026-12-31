---
card_id: "PULSO-TASK-578"
title: "API: Entrevista do primeiro acesso"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-250"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Entrevista do primeiro acesso

> **Contexto:** Feature PULSO-FEAT-250 · Épico PULSO-EPIC-027 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/onboardingService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/onboardingController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/onboardingRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/onboardingSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Salvar por passo, para continuar de onde parou
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve exibir um wizard de onboarding guiado após o primeiro login/cadastro (RF-151)
- [ ] O onboarding deve ter uma parte essencial no primeiro acesso e uma lista "Complete seu Pulso" com o restante (RF-779)
- [ ] Toda pergunta deve poder ser pulada, e o que ficar em branco não deve receber data, valor ou perfil padrão (RF-780)
- [ ] O onboarding deve mostrar o progresso e permitir voltar e continuar de onde parou (RF-781)
- [ ] Tudo o que for respondido no onboarding deve poder ser alterado nas configurações (RF-782)
- [ ] Quem já usa o Pulso deve receber o convite para o onboarding, sem ser obrigado (RF-783)
- [ ] O onboarding deve perguntar como a pessoa quer ser chamada, a foto e o tema (claro, escuro ou do aparelho) (RF-784)
- [ ] O motivo de uso informado deve mudar os destaques do dashboard e a lista "Complete seu Pulso" (RF-785)
- [ ] Ao final, o sistema deve mostrar quanto entra, quanto está comprometido e quanto sobra no mês (RF-810)
- [ ] Quem já usa não perde nenhuma configuração
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
