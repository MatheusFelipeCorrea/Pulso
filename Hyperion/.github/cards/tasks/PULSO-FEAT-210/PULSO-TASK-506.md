---
card_id: "PULSO-TASK-506"
title: "API: Grupos fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-210"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Grupos fase 2

> **Contexto:** Feature PULSO-FEAT-210 · Épico PULSO-EPIC-008 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/grupoService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/grupoController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/grupoRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/grupoSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O grupo deve permitir enquetes (RF-544)
- [ ] O grupo deve ter uma lista de tarefas com responsáveis (RF-545)
- [ ] O grupo deve exibir a chave Pix de quem recebe, apenas para cópia (RF-546)
- [ ] A viagem do grupo deve ter um roteiro por dia (RF-547)
- [ ] A sobra de uma meta deve poder ser devolvida proporcionalmente ou passada para a próxima (RF-548)
- [ ] O grupo deve permitir incluir na divisão pessoas sem conta no Pulso (RF-549)
- [ ] O grupo deve gerar um resumo em imagem ou PDF para compartilhar (RF-550)
- [ ] O sistema deve oferecer modelos de grupo com itens comuns (RF-551)
- [ ] Metas do grupo devem poder ser em moeda estrangeira (RF-552)
- [ ] O grupo deve ter um álbum da viagem (RF-553)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
