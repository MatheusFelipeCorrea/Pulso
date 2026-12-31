---
card_id: "PULSO-TASK-496"
title: "API: Ajustes de metas, aportes e pretensões"
status: "Backlog"
type: "Task"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-205"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes de metas, aportes e pretensões

> **Contexto:** Feature PULSO-FEAT-205 · Épico PULSO-EPIC-008 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/grupoService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/grupoController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/grupoRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/grupoSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O admin deve poder editar e excluir metas do grupo (RF-520)
- [ ] O membro deve poder editar e excluir os próprios aportes, e o admin, qualquer aporte (RF-521)
- [ ] Ao sair um membro, o sistema deve perguntar se as pretensões ficam, e o admin deve poder removê-las depois (RF-522)
- [ ] O prazo de meta e a data da viagem não devem ser aceitos no passado (RF-527)
- [ ] O usuário deve poder apagar a própria mensagem do chat (RF-528)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
