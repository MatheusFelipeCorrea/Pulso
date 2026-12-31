---
card_id: "PULSO-TASK-500"
title: "API: Dinheiro do grupo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-207"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Dinheiro do grupo

> **Contexto:** Feature PULSO-FEAT-207 · Épico PULSO-EPIC-008 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/grupoService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/grupoController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/grupoRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/grupoSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- O aporte tira do disponível com uma transferência; "só registrar" não mexe no saldo
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O aporte no grupo deve sair do saldo disponível, com a opção de apenas registrar (RF-529)
- [ ] O grupo deve mostrar quanto cada um precisa guardar por mês e quem está atrasado (RF-531)
- [ ] O grupo deve calcular o acerto de contas (quem paga quem) (RF-532)
- [ ] O membro deve poder receber um lembrete privado de aporte (RF-538)
- [ ] O grupo deve poder indicar um tesoureiro e quanto deve estar com essa pessoa (RF-541)
- [ ] O aporte deve poder ficar pendente até o tesoureiro confirmar (RF-542)
- [ ] O grupo deve simular o efeito da desistência de um membro (RF-543)
- [ ] Dados pessoais nunca aparecem para o grupo
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
