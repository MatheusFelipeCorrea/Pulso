---
card_id: "PULSO-TASK-580"
title: "API: Renda, vales e datas"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-251"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Renda, vales e datas

> **Contexto:** Feature PULSO-FEAT-251 · Épico PULSO-EPIC-027 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/onboardingService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/onboardingController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/onboardingRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/onboardingSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Modo de uso e datas só com o que a pessoa responder
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O usuário deve poder cadastrar mais de uma fonte de renda (RF-786)
- [ ] A renda deve ser informada pelo valor líquido, ou por uma média quando varia (RF-787)
- [ ] A renda deve poder ser dividida em duas ou mais partes, por porcentagem ou valor, cada uma com sua data (RF-788)
- [ ] Cada data de recebimento deve aceitar dia fixo, dia útil, último dia útil, semanal ou sem data certa (RF-789)
- [ ] O usuário deve escolher se o recebimento antecipa ou adia quando cair em fim de semana ou feriado (RF-790)
- [ ] Quem é CLT deve poder informar 13º, férias e PLR (RF-791)
- [ ] O usuário deve informar se tem VA, VR, os dois separados, um vale único dividido ou nenhum (RF-792)
- [ ] No vale único, o usuário deve informar o total e a porcentagem de cada parte, vendo os valores calculados (RF-793)
- [ ] Mudanças em valor, porcentagem ou data devem valer dali em diante, sem alterar o que já foi lançado (RF-794)
- [ ] O onboarding deve perguntar o meio de transporte, os dias presenciais e os dados do VT (RF-795)
- [ ] Remover o dia 5 e o perfil CLT automáticos
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
