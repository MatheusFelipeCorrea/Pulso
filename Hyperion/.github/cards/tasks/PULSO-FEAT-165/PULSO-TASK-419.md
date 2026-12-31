---
card_id: "PULSO-TASK-419"
title: "API: Dinheiro guardado e uso do valor"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-165"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Dinheiro guardado e uso do valor

> **Contexto:** Feature PULSO-FEAT-165 · Épico PULSO-EPIC-004 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/metaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/metaController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/metaRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/metaSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Guardado é uma transferência entre o disponível e a meta, com histórico
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] Ao excluir uma meta com dinheiro guardado, o sistema deve perguntar o destino do valor (devolver ao disponível, registrar como despesa ou dar baixa) e mostrar o efeito no saldo antes de confirmar (RF-373)
- [ ] Só o que saiu do disponível pode ser devolvido; o "já estava guardado" não soma ao saldo
- [ ] O aporte deve tirar o valor do disponível e mantê-lo como guardado; dinheiro que já estava guardado pode ser marcado assim, sem mudar o saldo (RF-353)
- [ ] Aportes antigos ficam como já guardados
- [ ] O usuário deve poder retirar valor de uma meta informando o motivo, sem perder o histórico (RF-355)
- [ ] O usuário deve poder transferir valor entre metas (RF-365)
- [ ] Ao realizar o objetivo, o usuário deve poder registrar a despesa usando o valor guardado (RF-366)
- [ ] A Poupança fica separada das metas, porque não é uma meta
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
