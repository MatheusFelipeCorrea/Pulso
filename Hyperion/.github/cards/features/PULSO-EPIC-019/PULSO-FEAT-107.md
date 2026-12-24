---
card_id: "PULSO-FEAT-107"
title: "Tela de Gamificação (/achievements)"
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
  - "Frontend"
  - "UX / UI"
  - "Acessibilidade"
---

# [FEATURE] Tela de Gamificação (/achievements)

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-019. A rota `/achievements` já está no menu (`config/sidebarNavigation.js`, `config/appRoutes.js`), mas cai no `InDevelopmentPage`. Implementar a tela do protótipo do PO consumindo as APIs das PULSO-FEAT-103 a 106.

## 📝 Descrição

Como usuário, eu quero uma tela que mostre meu streak, meu elo, minhas conquistas, o desafio do mês, a dica do dia, meu histórico de XP e o quiz, para acompanhar minha evolução e ter vontade de voltar todo dia.

## 🧱 Layout (desktop → mobile empilhado)

| Ordem | Bloco | Conteúdo |
|-------|-------|----------|
| Topo | Cabeçalho | "Gamificação" + "Seu progresso financeiro" + interruptor do módulo |
| 1 | Streak | Chama animada, "12 dias consecutivos", recorde, aviso "em risco" se ainda não houve atividade hoje |
| 1 | Elo | Emblema do elo, "Ouro III", barra de XP e "Faltam 350 XP para Ouro II" |
| 1 | Conquistas | "21 de 76 desbloqueadas" + mini badges das mais recentes |
| 2 | Desafio do mês | Título, descrição, barra de progresso, recompensa e dias restantes |
| 3 | Vitrine de conquistas | Duas faixas rolando em sentidos opostos (pausa no hover/foco) + "Ver todas" |
| 4 | Dica do dia | Ilustração + dica contextual |
| 4 | Quiz do dia | Status (pendente, em andamento, concluído com acertos) e botão "Responder quiz" |
| 4 | Histórico de XP | Eventos da semana com ícone, descrição, XP e data |

## ✅ Critérios de Aceite

- Notificações `CONQUISTA` e `STREAK` abrem a tela real
- Módulo desligado: a tela mostra um convite para religar; o item do menu continua visível
- Cada bloco tem carregamento, vazio e erro com "Tentar novamente"
- Responsivo (grid → uma coluna), temas claro e escuro, `prefers-reduced-motion` (faixas viram grade estática)
- Acessível: headings por bloco, barras com `aria-valuenow`, vitrine pausável e navegável por teclado
- Testes Vitest da página e dos componentes principais

## 🔗 Sub-issues

- PULSO-TASK-264
- PULSO-TASK-265
- PULSO-TASK-266
- PULSO-TASK-267

## 📋 Resumo

### ✅ Concluído
- Tela `/achievements` real (rota registrada, `Achievements.jsx` de 0 bytes removido), com streak, elo, conquistas, desafio, vitrine, dica, quiz e histórico de XP
- Vitrine em loop com pausa e `prefers-reduced-motion`; painel "Ver todas" com filtros e detalhe; interruptor do módulo com confirmação e convite quando desligado
- Cada bloco com carregamento, vazio e erro com "Tentar novamente"; `quizHoje` e `dica` no resumo
- O card "Continue assim!" da sidebar não existe no código (nada a ajustar)
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-019/PULSO-FEAT-107-tela-de-gamificacao/`

### ⏳ Pendente
- Nada
