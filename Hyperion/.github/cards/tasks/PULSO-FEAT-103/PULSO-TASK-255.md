---
card_id: "PULSO-TASK-255"
title: "Streak unificado (transação ou quiz) e módulo opcional"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-103"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
  - "Notificações"
---

# [TASK] Streak unificado (transação ou quiz) e módulo opcional

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-103. Hoje `transactionService.incrementarStreak` usa `startOfDay` no fuso do servidor (UTC no Render, então o "dia" vira às 21h de Brasília) e o streak só conta transação. A gamificação roda mesmo com `gamificacaoAtiva = false`.

## 🛠️ Implementação

### `api/src/services/gamification/streakService.js` (NOVO — CRIAR)
- `registrarDiaAtivo(usuarioId, origem)` (`TRANSACAO` ou `QUIZ`): usa a data de hoje em America/Sao_Paulo; mesmo dia = no-op; ontem = +1; senão = 1; atualiza `maiorSequencia` e `ultimoDiaAtivo`
- `streakAtual(sequencia, hoje)`: para leitura; se `ultimoDiaAtivo` < ontem, devolve 0 (sem gravar)
- Após incrementar: `notificarStreak` + avaliação das conquistas de constância (PULSO-TASK-258)

### `api/src/services/transactionService.js` (EXISTENTE — MODIFICAR)
- `criarTransacao` chama `streakService.registrarDiaAtivo(usuarioId, 'TRANSACAO')` e `concederXp` (+5); o `incrementarStreak` antigo fica comentado

### `api/src/services/gamification/moduloService.js` (NOVO — CRIAR)
- `gamificacaoAtiva(usuarioId)` com cache curto por requisição; todos os pontos de entrada da gamificação (XP, streak, conquistas, desafio, notificações) checam antes de rodar
- `definirAtiva(usuarioId, ativa)`: ao religar, o streak recomeça do zero; XP, elo, conquistas e histórico voltam intactos (RN-110); na primeira ativação, dispara a sincronização retroativa de conquistas (PULSO-TASK-258)

## 📐 Regras de Negócio

- Dia ativo = pelo menos 1 transação criada **ou** quiz concluído no dia (São Paulo)
- Transação lançada com data retroativa conta para o dia em que foi **registrada**
- Streak "em risco": ativo até ontem e ainda sem atividade hoje

## ✅ Critérios de Aceite

- Transação às 22h de Brasília conta para o dia certo (teste com relógio fixo)
- Quiz concluído mantém o streak sem transação
- Duas atividades no mesmo dia não incrementam duas vezes
- Módulo desligado: transação não mexe no streak nem gera XP/notificação; a criação da transação continua funcionando normalmente

## 📋 Resumo

### ✅ Concluído
- `streakService.registrarDiaAtivo` (São Paulo, condição no WHERE contra atividades simultâneas) e `streakAtual` para leitura
- `transactionService.criarTransacao` chama `eventosService.aposTransacaoCriada`; o `incrementarStreak` antigo ficou comentado; falha na gamificação só vai para o log
- `moduloService.gamificacaoAtiva/definirAtiva` (sem cache por requisição: leitura por chave única); religar zera só o streak
- Notificação de marco de streak passa a abrir `/achievements`

### ⏳ Pendente
- Sincronização retroativa de conquistas na primeira ativação: PULSO-TASK-258
