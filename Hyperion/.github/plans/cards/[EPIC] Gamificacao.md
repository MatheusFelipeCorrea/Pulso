# [EPIC] Gamificação — rollup Hyperion

> **Formato:** cards em `Hyperion/.github/cards/` (layout nested-by-parent) · este arquivo é leitura humana.
> **Propósito:** spec de implementação — cards em `Backlog` alinhados à arquitetura alvo do Pulso.

## Hierarquia

| Nível | ID | Título |
|-------|-----|--------|
| Epic | PULSO-EPIC-019 | Gamificação |
| Feature | PULSO-FEAT-103 | Motor de gamificação: XP, elos, streak e módulo opcional |
| Feature | PULSO-FEAT-104 | Catálogo de 76 conquistas, avaliador e badges |
| Feature | PULSO-FEAT-105 | Quiz diário personalizado (7 perguntas) |
| Feature | PULSO-FEAT-106 | Desafios mensais personalizados com recompensa em XP |
| Feature | PULSO-FEAT-107 | Tela de Gamificação (/achievements) |
| Task | PULSO-TASK-254–268 | Motor, conquistas, quiz, desafios, tela e requisitos |

---

---
card_id: "PULSO-EPIC-019"
title: "Gamificação"
status: "Done"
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

**Refs:** RF-079 · RF-080 · RF-081 (reescrito: elos) · RF-082 · RF-083 · RF-105 · RF-106 (reescrito: quiz diário) · RN-101 a RN-110 (revisadas na PULSO-TASK-268)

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

- Ranking entre usuários e competição em grupo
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

## 🔗 Sub-issues

- PULSO-FEAT-103
- PULSO-FEAT-104
- PULSO-FEAT-105
- PULSO-FEAT-106
- PULSO-FEAT-107
- PULSO-TASK-268

## 📋 Resumo

### ✅ Concluído
- Motor (FEAT-103), conquistas (FEAT-104), quiz diário (FEAT-105), desafios mensais (FEAT-106) e tela `/achievements` (FEAT-107) entregues na Sprint-9
- Requisitos, regras de negócio, specs BDD e auditoria atualizados (TASK-268)
- Fica para a Fase 4: perguntas do quiz geradas por IA (provedor registrado e desligado)

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-FEAT-103"
title: "Motor de gamificação: XP, elos, streak e módulo opcional"
status: "Done"
type: "Feature"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-019"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
  - "Regra de Negócio"
  - "API"
---

# [FEATURE] Motor de gamificação: XP, elos, streak e módulo opcional

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-019. Hoje o XP só sobe por 3 conquistas fixas, o `nivel` nunca muda, o streak usa o fuso do servidor (UTC no Render) e o `gamificacaoAtiva` é ignorado. Esta feature é a base de todas as outras do épico.

## 📝 Descrição

Como usuário, eu quero que meu XP, meu elo e meu streak reflitam o que eu faço no Pulso, e que eu possa desligar a gamificação sem perder nada, para me manter motivado do meu jeito.

## 🔌 Contrato

### `GET /api/gamification/resumo`

```json
{
  "ativa": true,
  "streak": { "atual": 12, "recorde": 30, "ativoHoje": true, "emRisco": false },
  "xp": { "total": 3150, "elo": { "tier": "OURO", "divisao": "III", "rotulo": "Ouro III", "inicio": 2700, "proximo": { "rotulo": "Ouro II", "xp": 3500 }, "progresso": 56.25 } },
  "conquistas": { "desbloqueadas": 21, "total": 76, "recentes": [{ "codigo": "STREAK_7", "nome": "7 dias seguidos", "icone": "Flame", "raridade": "RARA", "desbloqueadaEm": "2026-12-20T13:10:00Z" }] },
  "desafio": { "titulo": "Gaste 10% menos em Delivery", "progresso": 52, "recompensaXp": 200, "diasRestantes": 8, "concluido": false },
  "quizHoje": { "status": "PENDENTE", "respondidas": 0, "total": 7 },
  "dica": { "id": "…", "texto": "…", "tema": "ORCAMENTO" }
}
```

### `GET /api/gamification/historico?dias=7`
Eventos de XP (origem, descrição, XP, data), mais recentes primeiro.

### `GET|PATCH /api/gamification/preferencias`
`{ "ativa": boolean }`. Reaproveitado depois por Configurações e onboarding.

## ✅ Critérios de Aceite

- Elo calculado do XP total (função pura, tabela do épico); a coluna `nivel` fica sem uso (comentada no código, sem apagar)
- XP gravado em histórico (`EventoXp`) e idempotente por evento
- Streak no fuso de São Paulo; dia ativo = transação **ou** quiz; na leitura, streak sem atividade ontem nem hoje aparece como 0
- Com `gamificacaoAtiva = false`: nenhum XP, streak, conquista, desafio ou notificação; ao religar, o progresso anterior volta intacto (o streak recomeça)
- Endpoints com `authMiddleware`; com o módulo desligado, `resumo` responde `{ ativa: false }`
- Testes unitários e de integração

## 🔗 Sub-issues

- PULSO-TASK-254
- PULSO-TASK-255
- PULSO-TASK-256

## 📋 Resumo

### ✅ Concluído
- Migration aditiva `20261224120000_gamificacao_motor`: `EventoXp`, enums de origem/raridade/categoria, `Conquista.categoria/raridade/ordem`, `Sequencia.ultimoDiaAtivo` (preenchido a partir de `ultimaAtividade` em São Paulo)
- `services/gamification/`: `eloService`, `xpService`, `streakService`, `moduloService`, `eventosService` e `resumoService`
- Transação (+5, máx. 3/dia), meta concluída (+100) e conquista dão XP pelo histórico idempotente; subir de elo notifica
- Streak no fuso de São Paulo (transação ou quiz); módulo desligado não gera nada; religar recomeça só o streak
- Rotas `/api/gamification/resumo`, `/historico`, `/preferencias` (GET e PATCH)
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-019/PULSO-FEAT-103-motor-de-gamificacao/`

### ⏳ Pendente
- Nada: `desafio`, `quizHoje` e `dica` chegaram com as FEAT-105, 106 e 107, e as conquistas de elo e a sincronização retroativa com a TASK-258

---
---
card_id: "PULSO-FEAT-104"
title: "Catálogo de 76 conquistas, avaliador e badges"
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

# [FEATURE] Catálogo de 76 conquistas, avaliador e badges

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-019. O catálogo atual tem 3 itens fixos em `gamificationService.js` e os marcos de streak 3/14/30 só geram notificação, sem conquista. O PO pediu 76 conquistas com badges caprichados.

## 📝 Descrição

Como usuário, eu quero desbloquear conquistas pelo que faço no Pulso e ver cada uma com um badge bonito, o critério e quanto falta, para ter metas pequenas e frequentes.

## 🧱 Estrutura

- **11 categorias:** Primeiros passos, Constância, Registro, Orçamento, Metas, Dívidas, Economia, Conhecimento, Desafios, Viagens e grupos, Elos
- **4 raridades:** Comum (+10 XP), Rara (+25), Épica (+50), Lendária (+100 a +200)
- Cada conquista tem `codigo`, `nome`, `descricao`, `categoria`, `raridade`, `icone` (lucide), `criterio` (tipo + parâmetros), `recompensaXp` e `ordem`
- Lista completa na PULSO-TASK-257

## ✅ Critérios de Aceite

- 76 conquistas no banco (upsert idempotente; os códigos atuais `PRIMEIRA_TRANSACAO`, `STREAK_7` e `PRIMEIRA_META` são mantidos)
- Desbloqueio automático no evento ou no job diário (RN-103), nunca perdido (RN-104)
- Conquistas bloqueadas mostram critério e progresso (`atual`/`alvo`)
- Ao ligar o módulo pela primeira vez, o histórico do usuário desbloqueia o que já foi cumprido **sem** disparar uma enxurrada de notificações (1 notificação de resumo)
- Badges com moldura por raridade e cor por categoria, em claro e escuro

## 🔗 Sub-issues

- PULSO-TASK-257
- PULSO-TASK-258
- PULSO-TASK-259

## 📋 Resumo

### ✅ Concluído
- Catálogo de 76 conquistas em 11 categorias, com raridade, critério e XP; códigos antigos preservados
- Avaliador por eventos, job diário em lotes e sincronização retroativa (1 notificação de resumo)
- `GET /api/gamification/conquistas` com status, data e progresso; `AchievementBadge` e `EloEmblem`
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-019/PULSO-FEAT-104-catalogo-de-conquistas/`

### ⏳ Pendente
- Nada

---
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

---
---
card_id: "PULSO-FEAT-106"
title: "Desafios mensais personalizados com recompensa em XP"
status: "Done"
type: "Feature"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-EPIC-019"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
  - "Cron"
---

# [FEATURE] Desafios mensais personalizados com recompensa em XP

> **Contexto:** Sprint-9 · Épico PULSO-EPIC-019. A tabela `desafios_mensais` existe, mas não há código. A RN-107 previa geração pela Gemini; com a decisão de fonte híbrida, o desafio sai de **modelos de regra** sobre os dados do usuário, e a IA entra depois como provedor extra.

## 📝 Descrição

Como usuário, eu quero receber todo mês um desafio que faça sentido para os meus gastos, acompanhar o progresso e ganhar XP ao cumprir, para subir de elo melhorando de verdade.

## 🧩 Modelos de desafio

| Código | Desafio | Quando é sugerido | Progresso |
|--------|---------|-------------------|-----------|
| `REDUZIR_CATEGORIA` | Gaste {10/15/20}% menos em {categoria} | Categoria variável com maior gasto médio nos últimos 3 meses | gasto do mês vs. limite |
| `ORCAMENTO_EM_DIA` | Termine o mês sem estourar nenhum orçamento | Tem orçamentos ativos | categorias dentro do limite |
| `DIAS_ATIVOS` | Fique ativo em {15/20/25} dias do mês | Streak médio baixo | dias ativos no mês |
| `GUARDAR_RECEITA` | Guarde {10/15/20}% da sua receita | Receita recorrente e saldo positivo em algum dos últimos 3 meses | (receitas − despesas) ÷ receitas |
| `APORTAR_META` | Aporte R$ {valor} nas suas metas | Tem meta ativa | soma de aportes no mês |
| `DIAS_SEM_GASTO` | Tenha {4/6/8} dias sem nenhuma despesa | Gasta quase todo dia | dias sem despesa |
| `QUIZ_DO_MES` | Conclua {15/20/25} quizzes no mês | Poucos quizzes no mês anterior | quizzes concluídos |
| `QUITAR_PARCELA` | Pague {n} parcelas de dívida até o vencimento | Tem dívida "eu devo" em aberto | parcelas pagas em dia |

- Dificuldade (fácil, médio, difícil) cresce com o elo; recompensa +100, +200 ou +300 XP
- Sem dados suficientes (usuário novo): `DIAS_ATIVOS` fácil
- Um desafio por mês (já garantido por `@@unique([usuarioId, mes, ano])`); reseta no dia 1 (RN-108)

## ✅ Critérios de Aceite

- Gerado no primeiro acesso do mês ou pelo job diário (`/api/cron/daily`), o que vier primeiro; idempotente
- Progresso recalculado nos eventos relevantes e no job; concluído uma única vez, com XP e notificação
- Desafio não concluído no fim do mês fica no histórico como "não concluído", sem penalidade
- Testes de cada modelo, da escolha e do reset

## 🔗 Sub-issues

- PULSO-TASK-263

## 📋 Resumo

### ✅ Concluído
- 8 modelos de desafio por regras (sem IA), dificuldade pelo elo, XP 100/200/300, sem repetir o modelo do mês anterior
- Geração idempotente, progresso por evento, fechamento do mês (`NAO_CONCLUIDO` sem penalidade) e job diário
- `GET /api/gamification/desafios` e `desafio` no resumo
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-019/PULSO-FEAT-106-desafios-mensais/`

### ⏳ Pendente
- Nada

---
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

---
---
card_id: "PULSO-TASK-254"
title: "Modelo de dados, XP idempotente e cálculo de elo"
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
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [TASK] Modelo de dados, XP idempotente e cálculo de elo

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-103. Base de dados e regras de XP/elo usadas por todo o épico.

## 🛠️ Implementação

### `api/prisma/schema.prisma` + migration (EXISTENTE — MODIFICAR)
- `EventoXp` (NOVO): `id`, `usuarioId`, `origem` (enum `OrigemXp`: `TRANSACAO`, `QUIZ_ACERTO`, `QUIZ_CONCLUIDO`, `QUIZ_PERFEITO`, `META_CONCLUIDA`, `DESAFIO`, `CONQUISTA`), `xp`, `descricao`, `referenciaId`, `dia` (`@db.Date`, São Paulo), `criadoEm`; `@@unique([usuarioId, origem, referenciaId])`; `@@index([usuarioId, criadoEm(sort: Desc)])`
- `Conquista` (EXISTENTE): + `categoria`, `raridade` (enum `RaridadeConquista`), `ordem`
- `Sequencia` (EXISTENTE): + `ultimoDiaAtivo` (`@db.Date`); `nivel` permanece no banco, sem uso (comentar no código)
- Migration só aditiva; nada é apagado

### `api/src/services/gamification/eloService.js` (NOVO — CRIAR)
- `ELOS` (tabela do épico) e `calcularElo(xp)` → `{ tier, divisao, rotulo, inicio, proximo, progresso }` (função pura)

### `api/src/services/gamification/xpService.js` (NOVO — CRIAR)
- `concederXp(usuarioId, { origem, xp, referenciaId, descricao }, tx?)`: cria `EventoXp` + `increment` em `Sequencia.xp` na mesma transação; `P2002` (duplicado) = no-op
- Limite de 3 eventos `TRANSACAO` por dia (São Paulo)
- Respeita `gamificacaoAtiva` (desligado → no-op)
- Ao mudar de elo: notificação `CONQUISTA` "Você subiu para Ouro III!" e avaliação das conquistas de elo

### `api/src/services/gamificationService.js` (EXISTENTE — MODIFICAR)
- `desbloquearConquista` passa a usar `concederXp` (o `updateMany` direto vira comentário)

## 📐 Regras de Negócio

- XP por ação conforme a tabela do épico; marcos de streak dão XP só pela conquista
- XP e elo nunca diminuem
- Conclusão de meta (`metaService`, status `CONCLUIDA`) → +100 XP, uma vez por meta

## ✅ Critérios de Aceite

- `calcularElo` testado nas bordas de todos os 18 degraus (0, 199, 200, …, 23.500+)
- Mesmo evento duas vezes = XP uma vez só
- 4ª transação do dia não dá XP
- Usuário com módulo desligado não recebe XP

## 📋 Resumo

### ✅ Concluído
- Schema e migration aditiva; `nivel` marcado como sem uso no schema
- `eloService.calcularElo` testado nos 18 degraus; `xpService.concederXp` idempotente (P2002 = no-op), limite de 3 transações/dia e notificação ao subir de elo
- `desbloquearConquista` usa `concederXp` (o `updateMany` direto ficou comentado); meta concluída dá +100 XP uma vez

### ⏳ Pendente
- Avaliação das conquistas de elo ao subir: PULSO-TASK-258

---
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

---
---
card_id: "PULSO-TASK-256"
title: "API de gamificação: resumo, histórico e preferências"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-103"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "API"
---

# [TASK] API de gamificação: resumo, histórico e preferências

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-103. Endpoints que a tela `/achievements` consome (contrato na feature).

## 🛠️ Implementação

### `api/src/routes/gamificationRoutes.js` (NOVO — CRIAR) + registro em `routes/index.js`
- `GET /api/gamification/resumo`, `GET /api/gamification/historico`, `GET|PATCH /api/gamification/preferencias`, todos com `authMiddleware`

### `api/src/controllers/gamificationController.js` e `api/src/schemas/gamificationSchemas.js` (NOVOS — CRIAR)
- Zod: `dias` 1–30 (padrão 7); `ativa` booleano

### `api/src/services/gamification/resumoService.js` (NOVO — CRIAR)
- Junta streak (`streakAtual`), elo (`calcularElo`), contagem e 5 conquistas mais recentes, desafio do mês (gera se faltar), status do quiz de hoje e dica do dia
- Consultas em paralelo (`Promise.all`)

## ✅ Critérios de Aceite

- Contrato igual ao da PULSO-FEAT-103
- Módulo desligado: `resumo` → `{ ativa: false }`; `historico` → lista vazia; `PATCH` funciona sempre
- `400` para parâmetros inválidos; só dados do usuário autenticado
- Testes de integração das rotas (supertest)

## 📋 Resumo

### ✅ Concluído
- `gamificationRoutes`, `gamificationController`, `gamificationSchemas` (Zod: `dias` 1–30, padrão 7; `ativa` booleano) e `resumoService` com consultas em paralelo
- Testes de integração (supertest): 401 sem token, 400 para parâmetros inválidos, usuário do token

### ⏳ Pendente
- Desafio do mês, quiz de hoje e dica do dia no resumo: PULSO-FEAT-105 e 106

---
---
card_id: "PULSO-TASK-257"
title: "Catálogo das 76 conquistas (critério, raridade e XP)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-104"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
  - "Banco de Dados"
---

# [TASK] Catálogo das 76 conquistas (critério, raridade e XP)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-104. O catálogo sai do `gamificationService.js` (3 itens) para um arquivo próprio com as 76 conquistas abaixo, gravadas por upsert.

## 🛠️ Implementação

### `api/src/services/gamification/achievementsCatalog.js` (NOVO — CRIAR)
- Array com as 76 conquistas: `codigo`, `nome`, `descricao`, `categoria`, `raridade`, `icone`, `criterio` (`{ tipo, ...params }`), `recompensaXp`, `ordem`
- `garantirCatalogoConquistas` (EXISTENTE) passa a ler daqui; o array antigo fica comentado

**XP por raridade:** Comum 10 · Rara 25 · Épica 50 · Lendária 100 (exceto onde indicado). "Mês" sempre em America/Sao_Paulo; critérios mensais são avaliados no fechamento do mês (job diário do dia 1).

### 1. Primeiros passos (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `PRIMEIRA_TRANSACAO` | Primeiro passo | Registrar a 1ª transação | Comum | `Receipt` |
| `PRIMEIRA_RECEITA` | Dinheiro entrando | Registrar a 1ª receita | Comum | `BanknoteArrowUp` |
| `PRIMEIRA_CATEGORIA` | Do meu jeito | Criar a 1ª categoria personalizada | Comum | `Tags` |
| `PRIMEIRO_ORCAMENTO` | Planejador | Criar o 1º orçamento | Comum | `PiggyBank` |
| `PRIMEIRA_META` | Sonhador | Criar a 1ª meta | Comum | `Target` |
| `PRIMEIRA_IMPORTACAO` | Sem digitar | Importar o 1º extrato | Comum | `FileUp` |
| `PERFIL_COMPLETO` | Cartão de visitas | Ter foto de perfil e modo de uso definidos | Comum | `UserRoundCheck` |
| `PRIMEIRO_QUIZ` | Curioso | Concluir o 1º quiz | Comum | `Lightbulb` |

### 2. Constância (10)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `STREAK_3` | Esquentando | Streak de 3 dias | Comum | `Flame` |
| `STREAK_7` | 7 dias seguidos | Streak de 7 dias | Rara | `Flame` |
| `STREAK_14` | Duas semanas firmes | Streak de 14 dias | Rara | `Flame` |
| `STREAK_30` | 30 dias seguidos | Streak de 30 dias | Épica | `Flame` |
| `STREAK_60` | Hábito formado | Streak de 60 dias | Épica | `Flame` |
| `STREAK_90` | 90 dias seguidos | Streak de 90 dias | Épica (+75) | `Flame` |
| `STREAK_180` | Meio ano de foco | Streak de 180 dias | Lendária | `Flame` |
| `STREAK_365` | Um ano inteiro | Streak de 365 dias | Lendária (+200) | `Crown` |
| `DIAS_ATIVOS_100` | Centenário | 100 dias ativos no total (não precisam ser seguidos) | Rara | `CalendarCheck` |
| `RECOMECO` | Recomeço | Voltar a um streak de 7 dias depois de perder um streak de 7 ou mais | Rara | `RotateCcw` |

### 3. Registro (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `TRANSACOES_10` | Pegando o jeito | 10 transações registradas | Comum | `ListPlus` |
| `TRANSACOES_100` | Centena | 100 transações | Rara | `ListChecks` |
| `TRANSACOES_500` | Contador | 500 transações | Épica | `Calculator` |
| `TRANSACOES_1000` | Arquivista | 1.000 transações | Lendária | `Archive` |
| `MES_SEM_FUROS` | Mês sem furos | Ficar ativo em todos os dias de um mês | Épica | `CalendarDays` |
| `ETIQUETADOR` | Etiquetador | 20 transações com tag | Comum | `Tag` |
| `CARTEIRA_COMPLETA` | Carteira completa | Usar Dinheiro, VA, VR e VT no mesmo mês | Rara | `WalletCards` |
| `PILOTO_AUTOMATICO` | Piloto automático | Ter 3 transações recorrentes | Comum | `Repeat` |

### 4. Orçamento (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `DENTRO_DO_PLANO` | Dentro do plano | Fechar um mês sem estourar nenhum orçamento (com pelo menos 1) | Rara | `ShieldCheck` |
| `DISCIPLINA` | Disciplina | 3 meses seguidos sem estourar orçamento | Épica | `ShieldCheck` |
| `MESTRE_DO_ORCAMENTO` | Mestre do orçamento | 6 meses seguidos sem estourar orçamento | Lendária | `Shield` |
| `TUDO_SOB_CONTROLE` | Tudo sob controle | Orçamento em 5 categorias no mesmo mês | Comum | `LayoutGrid` |
| `SOBROU` | Sobrou! | Fechar um mês usando no máximo 80% do orçamento total | Rara | `Sparkles` |
| `FREIO_DE_MAO` | Freio de mão | Receber alerta de 80% numa categoria e fechar o mês abaixo de 100% nela | Rara | `Hand` |
| `CORTE_CERTEIRO` | Corte certeiro | Gastar 20% menos numa categoria do que no mês anterior (base ≥ R$ 100) | Rara | `Scissors` |
| `COMPRA_CONSCIENTE` | Compra consciente | Marcar o 1º item do Planejamento de Compra como comprado | Comum | `ShoppingBag` |

### 5. Metas (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `META_CONCLUIDA` | Primeira meta concluída | Concluir 1 meta | Rara | `Trophy` |
| `ESTRATEGISTA` | Estrategista | Concluir 3 metas | Épica | `Trophy` |
| `REALIZADOR` | Realizador | Concluir 10 metas | Lendária | `Award` |
| `FORMIGUINHA` | Formiguinha | 10 aportes em metas | Comum | `Coins` |
| `CONSTANTE` | Constante | Aportar em metas 6 meses seguidos | Épica | `TrendingUp` |
| `ADIANTADO` | Adiantado | Concluir uma meta antes do prazo | Rara | `Timer` |
| `VISAO_DE_FUTURO` | Visão de futuro | Criar meta com prazo de 12 meses ou mais | Comum | `Telescope` |
| `SONHO_GRANDE` | Sonho grande | Concluir uma meta de R$ 10.000 ou mais | Lendária | `Gem` |

### 6. Dívidas (6)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `ENCARANDO_DE_FRENTE` | Encarando de frente | Registrar a 1ª dívida | Comum | `FileText` |
| `PESO_A_MENOS` | Peso a menos | Quitar 1 dívida "eu devo" | Rara | `Feather` |
| `ZEROU_AS_DIVIDAS` | Zerou as dívidas | Quitar todas as dívidas "eu devo" (tendo tido ao menos 1) | Épica | `BadgeCheck` |
| `PONTUAL` | Pontual | Quitar 3 dívidas "eu devo" até o prazo de devolução | Rara | `AlarmClockCheck` |
| `ACERTO_DE_CONTAS` | Acerto de contas | Receber 1 dívida "me devem" | Comum | `HandCoins` |
| `LIVRE` | Livre | 6 meses seguidos sem dívida "eu devo" em aberto (depois de ter tido uma) | Lendária | `Bird` |

### 7. Economia (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `MES_POSITIVO` | Primeiro mês positivo | Fechar um mês com receitas > despesas | Rara | `CircleDollarSign` |
| `TENDENCIA_DE_ALTA` | Tendência de alta | 3 meses seguidos positivos | Épica | `TrendingUp` |
| `ANO_NO_AZUL` | Ano no azul | 12 meses seguidos positivos | Lendária (+200) | `Sun` |
| `POUPADOR` | Poupador | Guardar 10% da receita num mês | Rara | `PiggyBank` |
| `POUPADOR_NATO` | Poupador nato | Guardar 30% da receita num mês | Épica | `PiggyBank` |
| `COLCHAO` | Colchão | Saldo em Poupança ≥ 1 mês da despesa média (últimos 3 meses) | Épica | `BedDouble` |
| `RESERVA_DE_EMERGENCIA` | Reserva de emergência | Saldo em Poupança ≥ 6 meses da despesa média | Lendária | `LifeBuoy` |
| `MAIS_LEVE` | Mais leve | Fechar um mês gastando menos que no mês anterior | Comum | `TrendingDown` |

### 8. Conhecimento (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `ESTUDIOSO` | Estudioso | Concluir 7 quizzes | Comum | `BookOpen` |
| `ALUNO_DEDICADO` | Aluno dedicado | Concluir 30 quizzes | Rara | `GraduationCap` |
| `PROFESSOR` | Professor | Concluir 100 quizzes | Épica | `School` |
| `GABARITOU` | Gabaritou | Acertar as 7 perguntas de um quiz | Rara | `CircleCheckBig` |
| `GENIO_DAS_FINANCAS` | Gênio das finanças | 10 quizzes com 7 acertos | Lendária | `Brain` |
| `MARATONA` | Maratona | Concluir o quiz 7 dias seguidos | Rara | `Zap` |
| `CEM_ACERTOS` | Cem acertos | 100 respostas certas no total | Rara | `Target` |
| `ENCICLOPEDIA` | Enciclopédia | Acertar ao menos 1 pergunta de cada tema do banco | Épica | `Library` |

### 9. Desafios (5)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `DESAFIANTE` | Desafiante | Concluir 1 desafio mensal | Rara | `Swords` |
| `COMPETIDOR` | Competidor | Concluir 3 desafios | Épica | `Medal` |
| `IMPARAVEL` | Imparável | Concluir desafios 3 meses seguidos | Épica | `Rocket` |
| `CAMPEAO_DO_ANO` | Campeão do ano | Concluir 12 desafios | Lendária | `Crown` |
| `SEM_MEDO` | Sem medo | Concluir um desafio difícil | Épica | `Mountain` |

### 10. Viagens e grupos (5)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `PRIMEIRA_VIAGEM` | Primeira viagem planejada | Criar a 1ª viagem | Comum | `Plane` |
| `VIAJANTE_CONSCIENTE` | Viajante consciente | Concluir a meta vinculada a uma viagem | Rara | `Luggage` |
| `CIDADAO_DO_MUNDO` | Cidadão do mundo | Criar viagem em moeda diferente de BRL | Rara | `Globe` |
| `EM_EQUIPE` | Em equipe | Criar ou entrar em 1 grupo | Comum | `Users` |
| `CONTA_DIVIDIDA` | Conta dividida | Criar a 1ª divisão de despesas | Comum | `Split` |

### 11. Elos (2)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `BRILHO_DOURADO` | Brilho dourado | Alcançar o elo Ouro | Épica | `Star` |
| `LENDA` | Lenda | Alcançar o elo Lendário | Lendária (+200) | `Sparkles` |

**Total:** 8 + 10 + 8 + 8 + 8 + 6 + 8 + 8 + 5 + 5 + 2 = **76**

## ✅ Critérios de Aceite

- Teste garante 76 itens, códigos únicos, raridade/categoria válidas e XP conforme a raridade
- Ícones existem no `lucide-react` instalado (teste no web)
- `PRIMEIRA_TRANSACAO`, `STREAK_7` e `PRIMEIRA_META` mantêm o código (quem já desbloqueou não perde)

## 📋 Resumo

### ✅ Concluído
- `achievementsCatalog.js` com as 76 conquistas (critério, raridade, categoria e XP) e testes de consistência

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-258"
title: "Avaliador de conquistas: eventos, job diário e sincronização retroativa"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-104"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
  - "Cron"
  - "Notificações"
---

# [TASK] Avaliador de conquistas: eventos, job diário e sincronização retroativa

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-104. Hoje cada conquista tem um `if` espalhado (`processarAposTransacao`, `processarAposCriarMeta`). Com 76 critérios, a avaliação vira um motor por tipo de critério.

## 🛠️ Implementação

### `api/src/services/gamification/achievementEvaluator.js` (NOVO — CRIAR)
- Avaliadores por `criterio.tipo` (contagem, streak, mês fechado, sequência de meses, limiar de valor…), cada um devolvendo `{ atingido, atual, alvo }`
- `avaliarEvento(usuarioId, evento)`: evento → só as conquistas daquele grupo (ex.: `TRANSACAO_CRIADA` → Registro, Primeiros passos e Constância)
- `progresso(usuarioId)`: `atual`/`alvo` das bloqueadas para a tela (consultas agregadas, sem N+1)

### Ganchos (EXISTENTES — MODIFICAR, um `await` cada, com erro capturado para nunca quebrar o fluxo principal)
- `transactionService` (criar), `categoryService`, `budgetService`, `metaService` (criar, aporte, concluir), `importService`, `debtService` (criar, quitar), `viagemService`, `grupoService`, `expenseSplitService`, `purchasePlanningService` (comprado), perfil (avatar/modo de uso), quiz e desafio

### Job diário (`/api/cron/daily`, EXISTENTE — MODIFICAR)
- No dia 1: avalia os critérios de mês fechado (mês positivo, orçamento, poupança, "mais leve", "mês sem furos", sequências)
- Todo dia: `LIVRE`, `COLCHAO`/`RESERVA_DE_EMERGENCIA` e conquistas de elo pendentes
- Em lotes, só para usuários com o módulo ligado

### Sincronização retroativa
- `sincronizarConquistas(usuarioId)` na primeira ativação e uma vez para a base atual (script idempotente): desbloqueia o que já foi cumprido, concede o XP e manda **uma** notificação de resumo ("Você já tinha 9 conquistas!")

## ✅ Critérios de Aceite

- Cada tipo de critério com teste (atingido, não atingido, borda)
- Falha na gamificação não derruba a criação de transação/meta/etc. (teste)
- Job em lote idempotente (rodar duas vezes não duplica nada)
- Sincronização retroativa não gera mais de 1 notificação

## 📋 Resumo

### ✅ Concluído
- `achievementRules`/`achievementEvaluator` por eventos, `conquistasService` (desbloqueio idempotente, sincronização, job diário em lotes) e `GET /conquistas`
- Contagens ignoram ajustes da importação e usam o fuso de São Paulo; conquistas de elo avaliadas por último

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-259"
title: "Badges das conquistas e emblemas dos elos"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-104"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Badges das conquistas e emblemas dos elos

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-104. O PO quer "badges bonitinhas arrumadinhas" e um símbolo para cada elo.

## 🛠️ Implementação

### `web/src/components/features/gamification/AchievementBadge/AchievementBadge.jsx` (NOVO — CRIAR)
- Medalha hexagonal em SVG: moldura pela raridade (Comum cinza, Rara azul, Épica roxa, Lendária dourada com brilho animado), fundo pela cor da categoria e ícone lucide ao centro
- Estados: desbloqueada, bloqueada (cadeado, cinza, com anel de progresso `atual/alvo`) e "nova" (brilho uma vez)
- Tamanhos `sm`, `md`, `lg`; `aria-label` com nome, raridade e estado

### `web/src/components/features/gamification/EloEmblem/EloEmblem.jsx` (NOVO — CRIAR)
- Um emblema SVG por elo (Bronze, Prata, Ouro, Platina, Diamante, Lendário), com formato que evolui (escudo → escudo com asas → coroa) e marcação da divisão (III, II, I)
- Gradientes por elo, legíveis em claro e escuro

### `web/src/utils/gamification/achievementTheme.js` (NOVO — CRIAR)
- Cores por raridade e categoria via tokens `--ds-*` (novos tokens em `pulso-components.css`)

### Placeholders vazios (EXISTENTES — APAGAR os que não forem usados)
- `components/features/gamification/*/*.styles.jsx` e componentes de 0 bytes substituídos

## ✅ Critérios de Aceite

- Página do Design System (`DesignSystemDemo`) mostra todas as raridades, estados e os 18 emblemas
- `prefers-reduced-motion` desliga o brilho
- Teste de render (estado e rótulo acessível)

## 📋 Resumo

### ✅ Concluído
- `AchievementBadge` (hexágono por raridade/categoria, estados nova e bloqueada com progresso), `EloEmblem` (escudo, asas, coroa) e tema em `achievementTheme.js`, com testes

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-260"
title: "Banco curado de perguntas e dicas com tags"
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
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [TASK] Banco curado de perguntas e dicas com tags

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-105. Conteúdo base do quiz e da dica do dia (RF-105), escrito em pt-BR, com linguagem leve e explicação em cada resposta.

## 🛠️ Implementação

### `api/prisma/schema.prisma` + migration (EXISTENTE — MODIFICAR)
- `PerguntaQuiz`: `id`, `codigo` (único), `tema`, `dificuldade` (1–3), `tags` (`String[]`), `enunciado`, `alternativas` (Json, 4 itens), `indiceCorreto`, `explicacao`, `tipo` (`FIXA` | `MODELO`), `modelo` (Json, só para `MODELO`), `ativa`
- `DicaFinanceira`: `id`, `codigo`, `tema`, `tags`, `texto`, `ativa`

### `api/prisma/seeds/quizQuestions.js` e `api/prisma/seeds/financialTips.js` (NOVOS — CRIAR)
- **≥ 180 perguntas** em 12 temas: Orçamento, Reserva de emergência, Dívidas e juros, Cartão de crédito, Benefícios (VA/VR/VT), Metas, Investimentos básicos, Inflação, Consumo consciente, Viagens e câmbio, Finanças em grupo, Golpes e segurança
- Pelo menos 10 por tema; cada pergunta com tags de público (ex.: `tem_divida`, `usa_va_vr`, `tem_meta`, `orcamento_estourado`, `viaja`, `tem_grupo`, `poupa`, `iniciante`)
- **≥ 25 modelos** que usam os dados do usuário, ex.:
  - "Em {mes} você gastou {valor} com {categoria}. Se cortar 20%, quanto economiza por mês?"
  - "Seu VR de {valor} acabou no dia {dia}. Qual estratégia ajuda a fazer ele durar o mês todo?"
  - "Sua meta '{meta}' precisa de {falta} em {meses} meses. Quanto guardar por mês?"
  - Alternativas numéricas geradas a partir da resposta certa (variações plausíveis, sem duplicar)
- **≥ 90 dicas** com as mesmas tags
- Upsert por `codigo` (rodar de novo atualiza o conteúdo e não duplica)

## ✅ Critérios de Aceite

- Teste de validação do banco: 4 alternativas distintas, índice correto válido, explicação não vazia, tema conhecido, sem `codigo` repetido
- Teste de cada modelo com dados de exemplo (sem `{variavel}` sobrando, resposta certa entre as alternativas)
- Conteúdo revisado: sem promessa de rentabilidade e sem recomendação de produto financeiro específico

## 📋 Resumo

### ✅ Concluído
- Seeds de perguntas, dicas e modelos com tags, validados por testes (tema, dificuldade, sem promessa de rentabilidade)

### ⏳ Pendente
- Nada

---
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

---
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

---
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

---
---
card_id: "PULSO-TASK-264"
title: "Página, cards de streak, elo e conquistas e banner do desafio"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-107"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Página, cards de streak, elo e conquistas e banner do desafio

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-107. Esqueleto da tela e primeira dobra do protótipo.

## 🛠️ Implementação

### `web/src/pages/AchievementsPage.jsx` (NOVO — CRIAR) + rota em `App.jsx`
- Substitui o `pages/Achievements.jsx` vazio (apagar); remover `/achievements` da lista do `InDevelopmentPage`
- Hook `useGamification` (resumo + recarregar)

### `StreakCounter/StreakCounter.jsx` (EXISTENTE, vazio — MODIFICAR)
- Chama com animação de "fogo" (CSS), "12 dias consecutivos", "Maior: 30 dias"; estado "em risco" (chama fraca + "Faça o quiz ou registre algo hoje") e estado zerado ("Comece hoje")

### `FinancialLevel/FinancialLevel.jsx` (EXISTENTE, vazio — MODIFICAR)
- `EloEmblem`, "Ouro III", barra de XP (`3.150 / 3.500 XP`) e "Faltam 350 XP para Ouro II"; no Lendário I, "Elo máximo"

### `web/src/components/features/gamification/AchievementsSummary.jsx` (NOVO — CRIAR)
- "21 de 76 desbloqueadas" + 12 mini badges (recentes primeiro, completando com bloqueadas)

### `MonthlyChallenge/MonthlyChallenge.jsx` (EXISTENTE, vazio — MODIFICAR)
- Banner "Desafio de Dezembro": título, descrição, barra, recompensa (+200 XP) e dias restantes; estado concluído com selo

## ✅ Critérios de Aceite

- Layout do protótipo no desktop; cards empilham no mobile
- Barras com `role="progressbar"` e valores acessíveis
- Testes de render com os estados (ativo, em risco, zerado, elo máximo, desafio concluído)

## 📋 Resumo

### ✅ Concluído
- `AchievementsPage`, `StreakCounter`, `FinancialLevel`, `AchievementsSummary` e `MonthlyChallenge`, com `GamificationBlock` (carregando/vazio/erro) e `useGamification`

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-265"
title: "Vitrine animada e painel de todas as conquistas"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-107"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
  - "Acessibilidade"
---

# [TASK] Vitrine animada e painel de todas as conquistas

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-107. O PO imagina as conquistas "meio que scrolladas" numa faixa animada (RF-083).

## 🛠️ Implementação

### `web/src/components/features/gamification/AchievementsList/AchievementsList.jsx` (EXISTENTE, vazio — MODIFICAR)
- Duas faixas em loop infinito (CSS `@keyframes` + lista duplicada), em sentidos opostos e velocidades diferentes; a de cima com desbloqueadas, a de baixo com as próximas (bloqueadas com mais progresso)
- Bordas com fade; pausa no hover, no foco e por botão "Pausar animação"
- `prefers-reduced-motion` → grade estática rolável

### `AchievementCard/AchievementCard.jsx` (EXISTENTE, vazio — MODIFICAR)
- `AchievementBadge` + nome + data (desbloqueada) ou critério e progresso (bloqueada)

### `web/src/components/features/gamification/AllAchievementsModal.jsx` (NOVO — CRIAR)
- "Ver todas": grade das 76 agrupada por categoria; filtros (status, categoria, raridade) e busca; contador por categoria ("Metas 3/8")
- Detalhe ao clicar: badge grande, descrição, critério, XP e progresso

### API
- `GET /api/gamification/conquistas` (NOVO na `gamificationRoutes`): catálogo + status + progresso do usuário

## ✅ Critérios de Aceite

- Animação a 60 fps (só `transform`), sem rolagem horizontal da página
- Teclado percorre os cards da vitrine; leitores de tela não leem a lista duplicada (`aria-hidden` na cópia)
- Testes dos filtros e do detalhe

## 📋 Resumo

### ✅ Concluído
- `AchievementsList` (duas faixas em loop, pausa, cópias `aria-hidden`/`inert`) e `AllAchievementsModal` (filtros, busca sem acento, contadores e detalhe)

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-266"
title: "Dica do dia, card do quiz e histórico de XP"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-107"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "Backend"
  - "UX / UI"
---

# [TASK] Dica do dia, card do quiz e histórico de XP

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-107. Parte de baixo do protótipo (RF-105 e RF-106).

## 🛠️ Implementação

### Backend — dica do dia (`api/src/services/gamification/tipService.js`, NOVO — CRIAR)
- Escolhe 1 dica do banco (PULSO-TASK-260) pelas tags do perfil, semeada por usuário + dia, sem repetir nos últimos 30 dias; entra no `resumo`

### `web/src/components/features/gamification/DailyTip.jsx` (NOVO — CRIAR)
- Ilustração (porquinho com moedas em SVG, animação sutil) + texto da dica + tema

### `web/src/components/features/gamification/DailyQuizCard.jsx` (NOVO — CRIAR)
- "Quiz do dia": pendente ("7 perguntas · até +70 XP" + "Responder quiz"), em andamento ("Continuar · 3 de 7") e concluído ("5 de 7 acertos · +45 XP", botão "Ver respostas"); abre o `DailyQuizModal`

### `web/src/components/features/gamification/XpHistory.jsx` (NOVO — CRIAR)
- Eventos da semana: ícone por origem, descrição, "+5 XP" e data/hora; total da semana no cabeçalho; vazio "Nenhum XP esta semana — que tal o quiz?"

## ✅ Critérios de Aceite

- Ao concluir o quiz, card, histórico, XP e elo da página atualizam sem recarregar
- Testes dos 3 estados do card do quiz e do histórico (com e sem eventos)

## 📋 Resumo

### ✅ Concluído
- `DailyTip` (porquinho em SVG), `DailyQuizCard` (3 estados) e `XpHistory`; `tipService` e `quizHoje` no resumo

### ⏳ Pendente
- Nada

---
---
card_id: "PULSO-TASK-267"
title: "Módulo opcional na interface, estados, responsividade e testes"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-107"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
  - "Acessibilidade"
  - "QA / Testes"
---

# [TASK] Módulo opcional na interface, estados, responsividade e testes

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-107. Acabamento e o interruptor do módulo (onboarding e Configurações vêm depois e reaproveitam o mesmo componente).

## 🛠️ Implementação

### `web/src/components/features/gamification/GamificationToggle.jsx` (NOVO — CRIAR)
- Interruptor "Gamificação ativa" no cabeçalho da tela; ao desligar, confirmação ("Seu progresso fica guardado; o streak recomeça quando você voltar")
- Componente exportável para Configurações e onboarding

### Módulo desligado
- `/achievements` mostra um convite ilustrado com "Ativar gamificação"
- Card "Continue assim!" da sidebar (protótipo) só aparece com o módulo ligado
- Notificações de gamificação deixam de chegar (backend, PULSO-TASK-255)

### Acabamento
- Estados por bloco (carregando, vazio, erro com "Tentar novamente")
- Grid responsivo: 3 colunas → 2 → 1; testado em 1440, 850 e 390 px, claro e escuro
- Placeholders de 0 bytes em `components/features/gamification` apagados; incluir `'gamification'` e `pages/Achievements.jsx` em `web/tests/unit/legacyEmptyFiles.test.js`

### Testes
- `web/tests/unit/pages/achievementsPage.test.jsx` (NOVO — CRIAR): render com dados, módulo desligado, ligar/desligar, erro
- `npx vitest run`, `npm run lint` (0 erros) e `npm run build` verdes

## 📋 Resumo

### ✅ Concluído
- `GamificationToggle` (confirmação ao desligar), `GamificationDisabled`, CSS responsivo/tema escuro e testes Vitest da página, dos blocos e dos utilitários

### ⏳ Pendente
- Nada

---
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

---
