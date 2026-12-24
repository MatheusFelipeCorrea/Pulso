# Quiz diário personalizado (7 perguntas)

## Discovery
Épico: `PULSO-EPIC-019` (Gamificação) · Card: `PULSO-FEAT-105` · Tasks: `PULSO-TASK-260` (banco curado), `PULSO-TASK-261` (perfil, sorteio e API), `PULSO-TASK-262` (modal animado). Decisão do PO: a IA que gera perguntas sob medida fica para a Fase 4; o provedor está registrado e desligado.

## User Story
Como usuário do Pulso,
quero um quiz curto por dia, com perguntas ligadas ao meu uso do app,
para aprender finanças e ganhar XP sem esforço.

## Acceptance Criteria (high-level)
- [x] Banco curado: 180 perguntas (10 por tema, 12 temas), 96 dicas e 25 modelos com os dados do próprio usuário
- [x] 7 perguntas por dia, sorteadas por semente `usuário:dia` (estável no dia, diferente entre usuários e dias)
- [x] Até 2 modelos com dados do usuário; tags do perfil têm prioridade; no máximo 2 gerais
- [x] Sem repetir pergunta em 30 dias nem modelo em 7; dificuldade pelo elo
- [x] A resposta certa e a explicação só saem depois de responder; cada pergunta responde uma vez (409)
- [x] XP: +5 por acerto, +20 por conclusão, +15 por 7/7; a conclusão conta o dia no streak e avalia conquistas
- [x] Módulo desligado: 403 com mensagem amigável; sem quiz aberto: 404
- [x] Modal com 3 estados (pergunta, resposta, conclusão), teclado, foco preso e região `aria-live`
- [ ] Perguntas geradas por IA (Fase 4; provedor registrado e desligado)

## Out of Scope
- Card do quiz na tela de gamificação (`PULSO-FEAT-107`)
- IA generativa (Fase 4)

## Decisões técnicas
- Duas abas abrindo juntas: o segundo `create` cai na unicidade e lê o quiz existente.
- Respostas simultâneas para a mesma pergunta: a segunda recebe 409 (atualização condicional).
- O bônus de conclusão não é pago duas vezes em caso de corrida.
