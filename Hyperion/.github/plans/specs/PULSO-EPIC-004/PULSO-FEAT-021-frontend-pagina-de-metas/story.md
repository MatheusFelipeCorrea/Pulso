# Frontend — página de metas

- **Card:** PULSO-FEAT-021 · **Épico:** PULSO-EPIC-004 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-026 · RF-027 · RF-028 · RF-029 · RF-030 · RF-031 · RF-142 · RN-064 · RN-066 · RN-068

## User Story
Como usuário do Pulso, quero uma página de metas com abas por status, busca, cards de progresso, resumo lateral e modais de criação, aporte e exclusão, para gerenciar meus objetivos financeiros sem sair da tela.

## Critérios de Aceite (alto nível)
- [x] Rota `/goals` registrada em `App.jsx` (`GoalsPage`) dentro do layout autenticado.
- [x] Abas Todas, Ativas, Pausadas e Concluídas com contadores vindos do resumo.
- [x] Busca por nome aplicada pelo botão "Filtrar".
- [ ] Filtro de intervalo de prazo: o estado e os parâmetros existem, mas a página não exibe controle de prazo.
- [x] Paginação server-side (`limite: 10`) exibida quando há mais de uma página.
- [x] Barra de progresso e percentual em cada meta (RF-028); label "Venceu em …" e insight de prazo vencido (RN-068).
- [x] Atalho "Criar Reserva de Emergência" no modal de criação (RF-142).
- [x] Aporte disponível só para metas ATIVA (botão oculto nas demais, RN-064/RN-066), limitado ao valor restante e com data até hoje.
- [ ] Histórico de aportes editável para corrigir meta concluída: o card de meta concluída não tem botão de editar, então o modal com o histórico não é alcançável.

## Fora de Escopo
- Widget `DashboardActiveGoals` do dashboard e metas de grupo.
- Regras de negócio da API (PULSO-FEAT-018 a 020).
