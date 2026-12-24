---
card_id: "PULSO-TASK-263"
title: "Gerador, progresso e recompensa dos desafios mensais"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-106"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
  - "Banco de Dados"
  - "Cron"
---

# [TASK] Gerador, progresso e recompensa dos desafios mensais

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-106. Implementa os 8 modelos de desafio da feature sobre a tabela `desafios_mensais` existente.

## 🛠️ Implementação

### `api/prisma/schema.prisma` + migration (EXISTENTE — MODIFICAR)
- `DesafioMensal` + `modelo`, `dificuldade` (`FACIL` | `MEDIO` | `DIFICIL`), `recompensaXp`, `alvo` (Decimal), `atual` (Decimal), `status` (`ATIVO` | `CONCLUIDO` | `NAO_CONCLUIDO`); `progresso` e `concluido` existentes continuam preenchidos

### `api/src/services/gamification/challengeService.js` (NOVO — CRIAR)
- `obterOuGerarDesafio(usuarioId, mes)`: analisa os últimos 3 meses, filtra os modelos elegíveis, escolhe o de maior impacto (desempate semeado por usuário + mês) e não repete o modelo do mês anterior
- Dificuldade pelo elo: Bronze/Prata fácil, Ouro/Platina médio, Diamante/Lendário difícil (o alvo cresce junto)
- `atualizarProgresso(usuarioId, evento)` nos eventos do modelo (transação, aporte, quiz, quitação) e no job
- Concluir: uma vez só, XP do desafio, notificação e avaliação das conquistas de Desafios
- Job do dia 1: fecha o mês anterior (`NAO_CONCLUIDO` sem penalidade) e gera o do mês

## ✅ Critérios de Aceite

- Teste de elegibilidade e cálculo de cada um dos 8 modelos
- Usuário sem histórico recebe `DIAS_ATIVOS` fácil
- Gerar duas vezes no mesmo mês devolve o mesmo desafio
- Módulo desligado: não gera nem atualiza

## 📋 Resumo

### ✅ Concluído
- `challengeModels` e `challengeService` (gerar, medir, concluir e fechar), job diário e histórico, com 59 testes

### ⏳ Pendente
- Nada
