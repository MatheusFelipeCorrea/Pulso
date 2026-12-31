---
card_id: "PULSO-EPIC-019"
title: "Gamificação"
status: "Backlog"
type: "Epic"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
  - "UX / UI"
  - "Banco de Dados"
---

# [EPIC] Gamificação

> **Contexto:** a rota `/achievements` ("Gamificação" no menu) cai no `InDevelopmentPage`; `pages/Achievements.jsx` e `components/features/gamification/**` são arquivos vazios. O backend é um MVP estreito (auditoria `Documentacao/03-Auditorias/Product Owner/11-Gamificacao.md`): 3 conquistas fixas, nível nunca recalculado (todo mundo fica "Iniciante"), quase nenhum gatilho de XP da RN-105 e o `gamificacaoAtiva` sem efeito. As notificações `CONQUISTA` e `STREAK` **já são enviadas em produção** apontando para a tela vazia. Este épico entrega o **Módulo 11 — Gamificação** (RF-079 a RF-083, RF-105, RF-106) como **módulo opcional**, seguindo o protótipo do PO.

**Refs:** RF-079 · RF-080 · RF-081 (reescrito: elos) · RF-082 · RF-083 · RF-105 · RF-106 (reescrito: quiz diário) · RN-101 a RN-110 (revisadas na PULSO-TASK-268) · RF-471–492

> **Revisão dez/2026:** desafios e XP mais justos, streak que não desanima, missões, controle por parte e fase 2 social e de aprendizado.

## 🎯 Objetivos

1. **Streak** de dias ativos (transação **ou** quiz), com recorde e marcos
2. **Elo** do usuário por XP: Bronze, Prata, Ouro, Platina, Diamante e Lendário, cada um com divisões III, II e I e emblema próprio
3. **76 conquistas** em 11 categorias e 4 raridades, com badges, critério e progresso
4. **Desafio mensal** personalizado com recompensa em XP
5. **Vitrine animada** de conquistas (faixas rolando) e painel completo com filtros
6. **Dica do dia** contextual e **histórico de XP** da semana
7. **Quiz diário** com 7 perguntas moldadas à realidade de cada usuário, animado e no visual do Pulso
8. **Módulo opcional**: o usuário liga ou desliga sem perder progresso

## 🧭 Decisões do PO (23/12/2026)

| Tema | Decisão |
|------|---------|
| Níveis (RF-081) | **Elos com divisões** substituem Iniciante → Investidor: Bronze, Prata, Ouro, Platina, Diamante e Lendário, cada um com III, II e I (18 degraus). O elo nunca cai |
| Quiz (RF-106) | **Diário, 7 perguntas.** Fonte **híbrida**: banco curado com tags + modelos preenchidos com os dados reais do usuário; a IA (Fase 4, `aiProviderRouter`) entra depois como provedor extra |
| Streak (RN-101) | Dia ativo = registrar **pelo menos 1 transação ou concluir o quiz** do dia (America/Sao_Paulo) |
| Módulo opcional (RN-109/110) | **Ligado por padrão** até existir o onboarding; o usuário desliga (e religa) sem perder nada. Configurações e onboarding reaproveitam o mesmo endpoint |
| Conquistas | 76, definidas na PULSO-TASK-257 (catálogo, critério e XP de cada uma) |
| Sprint | Sprint-9 |
| Quebra | Épico → Features → Tasks |

## 🏆 Elos (XP acumulado)

| Elo | III | II | I |
|-----|-----|----|---|
| Bronze | 0 | 200 | 500 |
| Prata | 900 | 1.400 | 2.000 |
| Ouro | 2.700 | 3.500 | 4.400 |
| Platina | 5.400 | 6.600 | 8.000 |
| Diamante | 9.600 | 11.500 | 13.700 |
| Lendário | 16.200 | 19.500 | 23.500 |

## ✨ Tabela de XP (substitui RN-105)

| Ação | XP |
|------|----|
| Registrar transação | +5 (máx. 3 por dia) |
| Quiz diário | +5 por acerto, +20 ao concluir, +15 se acertar as 7 |
| Concluir meta | +100 |
| Concluir desafio mensal | +100 (fácil), +200 (médio), +300 (difícil) |
| Conquista | Comum +10, Rara +25, Épica +50, Lendária +100 |

Marcos de streak dão XP pela conquista correspondente (sem bônus duplicado).

## 🎭 Telas e fluxos

| Rota / Componente | Tela | Fluxos principais |
|-------------------|------|-------------------|
| `/achievements` | Gamificação | Ver streak, elo e conquistas; acompanhar o desafio; ler a dica; ver o histórico; abrir o quiz |
| Modal "Quiz do dia" | Quiz | Responder 7 perguntas, ver acerto/erro com explicação, ganhar XP, comemorar |
| Modal "Todas as conquistas" | Painel | Filtrar por categoria, raridade e status; ver critério e progresso |
| Interruptor "Gamificação" | `/achievements` (e futuramente Configurações/onboarding) | Desligar/religar o módulo |
| Notificações `CONQUISTA`/`STREAK` | Sino | Abrem `/achievements` |

## 🚫 Fora de escopo

- ~~Ranking entre usuários e competição em grupo~~ (ranking entregue; amigos e grupo entram na fase 2)
- Loja/troca de XP por recompensas
- Perguntas geradas por IA (entra com a Fase 4 como provedor do quiz)
- Tela de Configurações completa e onboarding (só o endpoint e o interruptor)
- App mobile (adiado)

## ⚠️ Regras gerais

- Tudo no fuso America/Sao_Paulo
- Conquistas e XP nunca se perdem (RN-104); desligar o módulo pausa, não zera (RN-110)
- Com o módulo desligado, nada de XP, streak, conquista, desafio ou notificação de gamificação
- XP idempotente: o mesmo evento nunca conta duas vezes
- Nada pode quebrar nas telas existentes; o que falhar é comentado, não apagado

## 🎨 Protótipo

- Gamificação: `telas/Gamificacao.dc.html`
- Pulou demais no quiz: `telas/GmQp.dc.html`
- Hoje em branco: `telas/GmBranco.dc.html`
- Desafios e ranking ligado: `telas/GmDes.dc.html`
- E ontem, gastou?: `telas/GmOntem.dc.html`
- Sequência em pausa: `telas/GmPausa.dc.html`
- Usei um protetor: `telas/GmProt.dc.html`
- Pausar: `telas/GmJp.dc.html`
- Extrato de XP: `telas/GmJx.dc.html`
- Escolher o desafio: `telas/GmJd.dc.html`
- Ligar e desligar fica só aqui: `telas/GmJa.dc.html`
- Ranking começa desligado: `telas/GmDes0.dc.html`
- Coleção, molduras e trilha: `telas/GmCol.dc.html`
- Desafiar alguém: `telas/GmJn.dc.html`
- Treinar as que errou: `telas/GmQt.dc.html`
- A retrospectiva: `telas/Retro.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Ligar e desligar fica só em Configurações; ranking começa desligado

## 🔗 Sub-issues

- PULSO-FEAT-103
- PULSO-FEAT-104
- PULSO-FEAT-105
- PULSO-FEAT-106
- PULSO-FEAT-107
- PULSO-TASK-268
- PULSO-FEAT-196
- PULSO-FEAT-197
- PULSO-FEAT-198
- PULSO-FEAT-199
- PULSO-FEAT-200

## 📋 Resumo

### ✅ Concluído
- Motor (FEAT-103), conquistas (FEAT-104), quiz diário (FEAT-105), desafios mensais (FEAT-106) e tela `/achievements` (FEAT-107) entregues na Sprint-9
- Requisitos, regras de negócio, specs BDD e auditoria atualizados (TASK-268)
- Fica para a Fase 4: perguntas do quiz geradas por IA (provedor registrado e desligado)

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Revisão dez/2026: PULSO-FEAT-196 a 200
