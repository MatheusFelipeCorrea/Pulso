---
card_id: "PULSO-FEAT-083"
title: "Observabilidade, documentação e testes de contrato da mensageria"
status: "Backlog"
type: "Feature"
priority: "Medium"
sprint: "Sprint-8"
story_points: null
reporter: null
parent: "PULSO-EPIC-014"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Documentação"
  - "Qualidade"
---

# [FEATURE] Observabilidade, documentação e testes de contrato da mensageria

> **Contexto:** Sprint-8 · Épico PULSO-EPIC-014 (Mensageria e Tempo Real).

## 📝 Descrição

Tornar a mensageria visível e testável: health com status do broker e do WebSocket, documentação e coleção Postman.

## ✅ Critérios de Aceite

- `/api/health` informa `broker: up|down|disabled` e número de conexões WebSocket
- Documentação e diagramas atualizados (implantação e sequência)
- Testes automatizados cobrindo fallback sem broker

## 🔗 Sub-issues

- PULSO-TASK-166

## 📋 Resumo

### ✅ Concluído
- Escopo definido e decisões registradas (D-007, D-008, D-010)

### ⏳ Pendente
- PULSO-TASK-166 — Backend e Docs — health da mensageria, diagramas e Postman
