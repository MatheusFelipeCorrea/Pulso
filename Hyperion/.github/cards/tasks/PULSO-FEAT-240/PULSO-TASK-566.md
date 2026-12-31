---
card_id: "PULSO-TASK-566"
title: "API: Importar com menos trabalho"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-240"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Importar com menos trabalho

> **Contexto:** Feature PULSO-FEAT-240 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/importService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/importController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/parsers/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/importSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Na prévia, o usuário deve poder mudar a categoria de várias linhas de uma vez (RF-706)
- [ ] O sistema deve lembrar o formato de arquivo de cada banco (RF-707)
- [ ] O usuário deve poder importar vários arquivos de uma vez (RF-708)
- [ ] O usuário deve poder importar também pela tela de Transações (RF-709)
- [ ] O sistema deve sugerir contas recorrentes e assinaturas encontradas no arquivo (RF-710)
- [ ] O sistema deve avisar quando houver período sem importação entre dois arquivos (RF-715)
- [ ] O usuário deve poder marcar um tipo de linha para vir desmarcado nas próximas importações (RF-716)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
