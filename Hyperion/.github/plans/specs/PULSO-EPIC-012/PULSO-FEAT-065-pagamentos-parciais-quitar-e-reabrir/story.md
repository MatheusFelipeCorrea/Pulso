# Pagamentos parciais, quitar e reabrir

- **Card:** PULSO-FEAT-065 · **Épico:** PULSO-EPIC-012 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-129 · RN-076 · RF-NOVO-O1

## User Story
Como usuário com empréstimos em aberto, quero registrar pagamentos parciais, quitar o saldo restante e desfazer quitações, para que o saldo de cada dívida reflita exatamente o que já foi devolvido.

## Critérios de Aceite (alto nível)
- [x] `POST /api/dividas/:id/pagamentos` registra pagamento com valor > 0, ≤ saldo restante e data ≤ hoje; responde 201 com `{ divida, pagamento }`
- [x] Pagamento que zera o saldo quita a dívida automaticamente e grava `dataQuitacao` (RN-076)
- [x] `DELETE /api/dividas/:id/pagamentos/:pagamentoId` remove o pagamento e reabre a dívida se o saldo voltar a ser positivo (RF-NOVO-O1)
- [x] `PATCH /api/dividas/:id/quitar` registra um pagamento do saldo restante ("Quitação do saldo restante") e marca a dívida como quitada
- [x] `PATCH /api/dividas/:id/reabrir` reabre dívida quitada, exceto quando está coberta por pagamentos (é preciso remover um pagamento antes)
- [x] `sincronizarQuitacao` mantém o flag `quitada` coerente com o saldo calculado
- [x] Saldo calculado com arredondamento de 2 casas (`roundMoney`) e restante nunca negativo
- [x] Pagamentos e dívidas de outro usuário não são acessíveis (404)

## Fora de Escopo
- Geração de transação a partir de pagamento (RN-079)
- Edição de um pagamento já registrado (só registrar e excluir)
- UI dos modais de pagamento/quitação (PULSO-FEAT-068)
