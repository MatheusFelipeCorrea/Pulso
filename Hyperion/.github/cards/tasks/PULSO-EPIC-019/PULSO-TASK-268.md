---
card_id: "PULSO-TASK-268"
title: "Requisitos, regras de negócio e spec BDD da gamificação"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-019"
due_date: null
board_sync_at: null
categories:
  - "Documentação"
  - "Regra de Negócio"
---

# [TASK] Requisitos, regras de negócio e spec BDD da gamificação

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-019. As decisões do PO mudam requisitos e regras existentes; documentar antes de fechar o épico.

## 🛠️ Implementação

### `Documentacao/01-Produto/Requisitos/Readme.md` (EXISTENTE — MODIFICAR)
- RF-079: streak por transação **ou** quiz
- RF-081 reescrito: elos Bronze → Lendário com divisões III/II/I por XP
- RF-106 reescrito: quiz **diário** de 7 perguntas personalizadas
- Novos RFs: módulo opcional (ligar/desligar), histórico de XP, vitrine animada, catálogo de 76 conquistas com raridades
- Marcar RF-079 a RF-083, RF-105 e RF-106 como entregues ao fechar

### `Documentacao/01-Produto/Regras-de-Negocio/RegrasDeNegocio.md` (EXISTENTE — MODIFICAR)
- RN-101 (dia ativo = transação ou quiz, fuso de São Paulo), RN-105 (nova tabela de XP), RN-106 (elos), RN-107 (desafio por modelos de regra; IA opcional), RN-110 (religar: streak recomeça, resto intacto)
- Novas RNs: limite de XP por transação/dia, idempotência do XP, quiz sem repetir em 30 dias, sincronização retroativa

### `Hyperion/.github/plans/specs/PULSO-EPIC-019/` (NOVO — CRIAR)
- Spec BDD por feature (skill acceptance-spec), com evidência nos testes

### `Documentacao/03-Auditorias/Product Owner/11-Gamificacao.md` (EXISTENTE — MODIFICAR)
- Nota de fechamento ligando cada achado ao card que resolveu

## ✅ Critérios de Aceite

- Nenhum RF/RN do módulo contradiz o código entregue
- Specs com evidência para cada cenário

## 📋 Resumo

### ✅ Concluído
- RF-078 a RF-083, RF-105 e RF-106 concluídos/reescritos e novos RF-209 a RF-211 em `Requisitos/Readme.md` (contagens e módulo 11 atualizados)
- RN-101 a RN-110 atualizadas e novas RN-171 a RN-176 em `RegrasDeNegocio.md`
- Specs BDD das FEAT-103 a 107 em `Hyperion/.github/plans/specs/PULSO-EPIC-019/` e nota de fechamento em `Documentacao/03-Auditorias/Product Owner/11-Gamificacao.md`

### ⏳ Pendente
- Nada
