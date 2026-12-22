---
card_id: "PULSO-TASK-166"
title: "Backend e Docs — health da mensageria, diagramas e Postman"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-FEAT-083"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] Backend e Docs — health da mensageria, diagramas e Postman

> **Contexto:** Sprint-8 · Feature PULSO-FEAT-083.

## 📝 Descrição

Health nunca falha por causa do broker (apenas informa). Atualizar `pulso-implantacao.puml` e `Hospedagem.md`.

## 🛠️ Implementação

### Arquivos

- `src/routes/healthRoutes.js` — `broker` e `websocket`
- `Documentacao/04-Diagramas` — implantação e sequência
- Coleção Postman — verificação do health e 401 em rotas protegidas

## ✅ Definition of Done

- Lint e testes verdes (`npm run lint` / `npm test`)
- Sem `AMQP_URL` o comportamento atual é preservado
- Branch `feat/pulso-task-166-<slug>` → PR para `Sprint-8`

## 📋 Resumo

### ✅ Concluído
- Escopo definido

### ✅ Entregue
- Implementado e testado na Sprint-8 (PR #619)
