---
card_id: "PULSO-TASK-425"
title: "API: Criar e acompanhar"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-168"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Criar e acompanhar

> **Contexto:** Feature PULSO-FEAT-168 · Épico PULSO-EPIC-004 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/metaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/metaController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/metaRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/metaSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O sistema deve comemorar os marcos de 25%, 50% e 75% (RF-362)
- [ ] O usuário deve poder anotar onde o dinheiro da meta está guardado (RF-363)
- [ ] O sistema deve oferecer modelos de meta (viagem, carro, curso, casa) (RF-364)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
