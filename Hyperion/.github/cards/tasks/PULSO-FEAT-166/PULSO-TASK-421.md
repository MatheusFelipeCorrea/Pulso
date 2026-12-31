---
card_id: "PULSO-TASK-421"
title: "API: Ajustes e regras da meta"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-166"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes e regras da meta

> **Contexto:** Feature PULSO-FEAT-166 · Épico PULSO-EPIC-004 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/metaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/metaController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/metaRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/metaSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] A sugestão de reserva de emergência deve usar apenas os meses com histórico e informar quantos foram (RF-354)
- [ ] O usuário deve poder definir a prioridade entre as metas (RF-356)
- [ ] O usuário deve poder guardar acima do valor-alvo (RF-367)
- [ ] O usuário deve poder criar meta sem prazo (RF-368)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
