# Frontend — página e componentes

- **Card:** PULSO-FEAT-062 · **Épico:** PULSO-EPIC-011 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-115 · RF-116 · RF-117 · RF-118 · RF-119 · RF-120

## User Story
Como usuário autenticado, quero uma tela de Divisão de Despesas com meu saldo, as divisões ativas e o histórico, para criar contas divididas, marcar pagamentos, lembrar de cobrar e excluir divisões sem sair da página.

## Critérios de Aceite (alto nível)
- [x] Rota autenticada `/expense-split` (dentro de `ProtectedRoute`), com item "Divisão de Despesas" na sidebar e título em `appRoutes.js`.
- [x] `ExpenseSplitSummaryCards` exibe "Me devem", "Eu devo" e "Saldo".
- [x] Lista de ativas com empty state + histórico colapsável e paginado.
- [x] Modal de formulário (criar/editar, igual/personalizado, quem pagou).
- [x] Modal de detalhes com pagar/despagar: "marcar como pago" fica no card da divisão e "Desfazer pagamento" (com confirmação) fica no modal de detalhes (PULSO-TASK-197).
- [x] Modal de lembrete (seleção de pendentes → RF-120) e modal de exclusão.
- [x] Client `expenseSplitService.js` e folha `expense-split.css`.

## Fora de Escopo
- Regras de negócio e validações finais (feitas pela API, PULSO-FEAT-058 a 061).
- Integração com o toggle de RF-095 (Grupos).
