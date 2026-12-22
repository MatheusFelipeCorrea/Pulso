# Frontend — página e componentes

- **Card:** PULSO-FEAT-068 · **Épico:** PULSO-EPIC-012 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-126 a RF-132 · RN-078

## User Story
Como usuário autenticado, quero uma tela de dívidas com abas, resumo, filtros e ações rápidas por empréstimo, para registrar, pagar, quitar e acompanhar quem me deve e a quem eu devo.

## Critérios de Aceite (alto nível)
- [x] Rota autenticada `/debts` (dentro de `ProtectedRoute`), com item "Dívidas" na sidebar e título em `appRoutes`
- [x] Abas "Me devem" / "Eu devo" / "Quitadas" com contadores do resumo
- [x] Cards de resumo (me devem / eu devo) clicáveis, que trocam a aba
- [x] Filtros: busca por nome, período do empréstimo, prazo de devolução, status (vencidas / vence em breve, oculto em Quitadas) e ordenação por valor; botão alterna "Filtrar" / "Limpar filtros"
- [x] Badges (`debtStatusUtils`): quitada com data, vencida há N dias, vence hoje, vence em N dias, parcialmente pago e sem prazo definido (RN-078)
- [x] Modais: criar/editar, registrar pagamento, quitar, desfazer quitação, excluir, detalhes com histórico e remoção de pagamento
- [x] Client `debtService.js` cobrindo todas as rotas de `/api/dividas` e estilos em `debts.css` (com media queries)
- [x] Notificação `DIVIDA_COBRANCA` direciona para `/debts`

## Fora de Escopo
- Regras de negócio do servidor (PULSO-FEAT-064 a 067)
- Exportação/compartilhamento de dívidas
- Vínculo com contatos ou usuários do sistema
