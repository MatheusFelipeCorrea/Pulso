---
card_id: "PULSO-TASK-261"
title: "Perfil do usuário, sorteio diário e API do quiz"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-105"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
  - "API"
  - "Banco de Dados"
---

# [TASK] Perfil do usuário, sorteio diário e API do quiz

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-105. Monta as 7 perguntas do dia de cada usuário, corrige no servidor e concede XP.

## 🛠️ Implementação

### `api/prisma/schema.prisma` + migration (EXISTENTE — MODIFICAR)
- `QuizDiario`: `id`, `usuarioId`, `dia` (`@db.Date`), `status` (`PENDENTE` | `EM_ANDAMENTO` | `CONCLUIDO`), `acertos`, `concluidoEm`; `@@unique([usuarioId, dia])`
- `RespostaQuiz`: `quizId`, `ordem` (1–7), `perguntaId` (null para modelo), `snapshot` (Json com enunciado, alternativas, correta e explicação já renderizados), `escolha` (null = pulou), `correta`, `respondidaEm`; `@@unique([quizId, ordem])`

### `api/src/services/gamification/perfilQuizService.js` (NOVO — CRIAR)
- `montarPerfil(usuarioId)` → tags + dados para os modelos (top categorias do mês anterior, saldo de VA/VR, metas ativas, dívidas, orçamentos estourados, viagens, grupos, elo)

### `api/src/services/gamification/quizService.js` (NOVO — CRIAR)
- `obterQuizDeHoje(usuarioId)`: cria na 1ª chamada do dia (São Paulo) com sorteio semeado por `usuarioId + dia`; mix: até 2 modelos, até 2 gerais, o resto pelas tags; dificuldade pelo elo; sem repetir pergunta dos últimos 30 dias
- Interface `provedorPerguntas` (`banco`, `modelos`, `ia`); o provedor `ia` fica registrado e desligado até a Fase 4
- `responder(usuarioId, ordem, escolha|null)`: corrige pelo `snapshot`, devolve `{ correta, indiceCorreto, explicacao, xpGanho }`; resposta repetida = `409`
- Ao responder a 7ª: `CONCLUIDO`, XP (+5 por acerto, +20 ao concluir, +15 se 7/7), `registrarDiaAtivo(QUIZ)` e avaliação das conquistas de Conhecimento

### Rotas (`gamificationRoutes.js`)
- `GET /api/gamification/quiz/hoje` → perguntas **sem** a resposta certa das ainda não respondidas
- `POST /api/gamification/quiz/hoje/respostas` `{ ordem, escolha }`

## ✅ Critérios de Aceite

- Dois perfis diferentes geram quizzes diferentes; o mesmo usuário no mesmo dia recebe sempre o mesmo quiz
- A resposta certa nunca aparece no `GET` antes de responder (teste)
- Retomar no meio do quiz mantém as respostas dadas
- Módulo desligado: `403` com mensagem amigável
- Testes de sorteio, correção, XP, idempotência e virada de dia

## 📋 Resumo

### ✅ Concluído
- `perfilQuizService`, `conteudoQuizService`, `quizService` (sorteio, sem repetir em 30/7 dias, dificuldade pelo elo) e rotas do quiz

### ⏳ Pendente
- Nada
