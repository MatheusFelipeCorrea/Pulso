---
card_id: "PULSO-TASK-262"
title: "Modal animado do quiz diário"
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
  - "Frontend"
  - "UX / UI"
  - "Acessibilidade"
---

# [TASK] Modal animado do quiz diário

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-105. O PO quer o quiz "bonitinho e animadinho", combinando com a estética do Pulso (protótipo com 3 estados).

## 🛠️ Implementação

### `web/src/components/features/gamification/DailyQuiz/DailyQuizModal.jsx` (NOVO — CRIAR)
- **Estado 1 — Pergunta:** cabeçalho "Quiz do dia" com lâmpada e selo "+XP"; "Pergunta 2 de 7" e barra segmentada (7 segmentos); enunciado; 4 alternativas (A–D) como `radiogroup`; "Pular pergunta" e "Confirmar resposta" (desabilitado sem escolha)
- **Estado 2 — Resposta:** a certa fica verde com ✓, a errada escolhida vermelha com ✗ e leve "tremida"; cartão de explicação ("Correto!" ou "Quase!") com o XP ganho subindo; "Próxima pergunta →"
- **Estado 3 — Conclusão:** confete (canvas leve, sem dependência pesada), "Quiz concluído!", "Você acertou 5 de 7", contador de XP animado de 0 até o total, barra do elo enchendo e, se subir de elo, o emblema novo com brilho; "Fechar"
- Teclado: 1–4/A–D escolhem, Enter confirma/avança; foco preso no modal; `aria-live` anuncia acerto/erro
- Transições suaves entre perguntas (slide + fade); `prefers-reduced-motion` desliga confete, tremida e slides

### `web/src/services/gamificationService.js` e `web/src/hooks/useDailyQuiz.js` (NOVOS — CRIAR)
- Carrega o quiz do dia, envia respostas, retoma de onde parou; erro de rede mantém a escolha e mostra "Tentar novamente"

### `web/src/styles/gamification.css` (NOVO — CRIAR)
- Paleta roxa do Pulso, verde/vermelho dos tokens de sucesso/erro, claro e escuro

## ✅ Critérios de Aceite

- Fluxo completo testado (responder certo, errado, pular, concluir) com a API mockada
- Quiz já concluído abre direto o resumo do dia
- Funciona em 390 px (alternativas empilhadas, botões no rodapé fixo do modal)

## 📋 Resumo

### ✅ Concluído
- `DailyQuizModal` com os 3 estados, confetes, teclado (1–4/A–D/Enter/Esc), foco preso, retomada e tratamento de 403/409/rede

### ⏳ Pendente
- Nada
