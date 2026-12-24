---
card_id: "PULSO-FEAT-105"
title: "Quiz diário personalizado (7 perguntas)"
status: "Done"
type: "Feature"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-019"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
  - "UX / UI"
---

# [FEATURE] Quiz diário personalizado (7 perguntas)

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-019. RF-106 pedia quiz semanal; o PO decidiu por **quiz diário de 7 perguntas** que mantém o streak vivo e se molda à realidade de cada usuário (quem tem dívida recebe perguntas de dívida, quem usa VA/VR recebe perguntas de benefício, e assim por diante).

## 📝 Descrição

Como usuário, eu quero responder 7 perguntas rápidas por dia sobre a minha vida financeira, ganhar XP e manter meu streak, para aprender sem esforço.

## 🧠 Personalização (fonte híbrida)

1. **Perfil do usuário → tags:** dívidas em aberto, uso de VA/VR/VT, metas ativas, orçamento estourado, categorias de maior gasto, viagens, grupos, poupança, modo de uso, elo
2. **Banco curado** (≥ 180 perguntas, cada uma com tags, tema e dificuldade)
3. **Modelos com dados reais:** perguntas montadas com números do próprio usuário (ex.: "Em novembro você gastou R$ 640 com Delivery. Cortando 20%, quanto sobraria por mês?")
4. **Provedor de IA** (Fase 4) plugável na mesma interface, desligado por padrão

## 🎮 Regras

- 7 perguntas por dia, sorteio determinístico por usuário e dia; sem repetir pergunta do banco em 30 dias
- Mix: até 2 modelos com dados reais, até 2 perguntas gerais, o resto pelas tags do usuário; dificuldade acompanha o elo
- A resposta certa só sai do servidor depois que o usuário responde
- Pular conta como erro, sem XP
- XP: +5 por acerto, +20 ao concluir, +15 se acertar as 7
- Concluir o quiz marca o dia como ativo no streak
- O quiz do dia vale até 23:59 (São Paulo); começou e não terminou, retoma de onde parou

## ✅ Critérios de Aceite

- Usuários com perfis diferentes recebem perguntas diferentes (teste com 2 perfis)
- Modal animado nos 3 estados do protótipo: pergunta, resposta (certa/errada com explicação) e conclusão com comemoração
- Acessível por teclado, com `prefers-reduced-motion` respeitado
- Testes de sorteio, correção, XP e da UI

## 🔗 Sub-issues

- PULSO-TASK-260
- PULSO-TASK-261
- PULSO-TASK-262

## 📋 Resumo

### ✅ Concluído
- Banco curado (180 perguntas, 96 dicas, 25 modelos com dados do usuário) e sorteio de 7 perguntas por semente `usuário:dia`
- API `GET /quiz/hoje` e `POST /quiz/hoje/respostas` (+5/+20/+15 XP, 409 em resposta repetida) e modal animado com teclado e `aria-live`
- Provedor de IA registrado e desligado; a decisão sobre IA fica para a Fase 4
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-019/PULSO-FEAT-105-quiz-diario/`

### ⏳ Pendente
- Nada
