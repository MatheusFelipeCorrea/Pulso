# Tasks — Frontend — página e componentes

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-125 | Frontend — ExpenseSplitPage e client | Página que carrega resumo, ativas e histórico paginado (headers `X-Total-*`), orquestra os modais e recarrega tudo após cada ação; client HTTP com todas as rotas de `/divisoes`; rota protegida, sidebar e título. | Web | `Codigo/Pulso/web/src/pages/ExpenseSplitPage.jsx`, `Codigo/Pulso/web/src/services/expenseSplitService.js`, `Codigo/Pulso/web/src/App.jsx`, `Codigo/Pulso/web/src/config/appRoutes.js`, `Codigo/Pulso/web/src/config/sidebarNavigation.js` |
| PULSO-TASK-126 | Frontend — cards, resumo e histórico | Cards de resumo (Me devem/Eu devo/Saldo), card de divisão ativa com ações (ver, lembrar, editar, excluir, marcar pago), linha de histórico e helpers `splitEqual`, `validarSomaPersonalizada`, `getParticipantesVisiveis`, `getPagador`. | Web | `Codigo/Pulso/web/src/components/features/expense-split/ExpenseSplitSummaryCards.jsx`, `Codigo/Pulso/web/src/components/features/expense-split/ExpenseSplitCard.jsx`, `Codigo/Pulso/web/src/components/features/expense-split/ExpenseSplitHistoryRow.jsx`, `Codigo/Pulso/web/src/utils/expenseSplitUtils.js` |
| PULSO-TASK-127 | Frontend — modais e CSS | Modal de formulário (criar/editar, igual/personalizada, quem pagou, preview), modal de detalhes (somente leitura), modal de lembrete (pendentes, data, repetição, Google) e confirmação de exclusão; estilos do módulo importados em `main.jsx`. | Web | `Codigo/Pulso/web/src/components/features/expense-split/ExpenseSplitFormModal.jsx`, `Codigo/Pulso/web/src/components/features/expense-split/ExpenseSplitDetailsModal.jsx`, `Codigo/Pulso/web/src/components/features/expense-split/ExpenseSplitReminderModal.jsx`, `Codigo/Pulso/web/src/components/features/expense-split/DeleteExpenseSplitModal.jsx`, `Codigo/Pulso/web/src/styles/expense-split.css` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/utils/expenseSplitUtils.test.js` | ⚠️ parcial |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/utils/expenseSplitUtils.test.js` | ⚠️ parcial |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | `Codigo/Pulso/web/tests/unit/pages/expenseSplitUndoPayment.test.jsx` | ⚠️ parcial |

## Divergências entre card e código
- ~~O card pede "detalhes (pagar/despagar)": o modal de detalhes é somente leitura; marcar como pago existe só no card ativo e `desmarcarParticipantePago` do client nunca é chamado — RF-118 (desfazer pagamento) não é alcançável pela UI.~~ ✅ Corrigido em PULSO-TASK-197 (desfazer pagamento no modal de detalhes; marcar como pago continua no card ativo).
- ~~Na edição o formulário sempre reenvia `participantes` e `pagoPor`: qualquer edição (até só o título) falha com `400` quando já há pagamento manual, e participantes são recriados mesmo sem mudança (o que solta lembretes ativos).~~ ✅ Corrigido em PULSO-TASK-194.
- ~~Na edição a categoria volta para vazio e o payload envia `icone: null` e `cor: null`, apagando ícone e cor da divisão se o usuário não reescolher a categoria.~~ ✅ Corrigido em PULSO-TASK-194.
- Em "Outra pessoa", o nome digitado precisa coincidir com um participante adicionado; a UI não valida nem adiciona o pagador, e a API responde `400` "Quem pagou a conta precisa ser um dos participantes (ou \"Você\")".
- A fórmula "R$ X ÷ N = R$ Y por pessoa" usa `valorTotal / n` sem distribuir centavos, enquanto o preview usa `splitEqual`; a nota "Valores negativos indicam que a pessoa deve receber" não corresponde a nenhum caso possível.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-194 (BUG-12) — Corrigir a edição da divisão de despesas — ✅ corrigido: o formulário só reenvia participantes/valores quando mudam (`montarPayloadEdicaoDivisao`), pré-seleciona a categoria e não apaga ícone/cor; a API remove os lembretes vinculados ao recriar participantes.
- PULSO-TASK-197 (PRD-04) — Permitir desfazer pagamento pela UI (RF-118) — ✅ corrigido: o modal de detalhes oferece "Desfazer pagamento" para participantes pagos (exceto quem pagou a conta), com diálogo de confirmação antes de chamar `desmarcarParticipantePago`.
