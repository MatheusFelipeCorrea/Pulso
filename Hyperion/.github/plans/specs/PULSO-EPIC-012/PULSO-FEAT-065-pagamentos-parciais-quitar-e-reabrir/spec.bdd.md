# Spec BDD — Pagamentos parciais, quitar e reabrir

## Feature: Ciclo de pagamento e sincronização de quitação

### Scenario 1: Registrar pagamento parcial sem quitar
Given uma dívida em aberto de R$ 100,00 sem pagamentos
When o usuário envia `POST /api/dividas/:id/pagamentos` com `valor: 30` e `dataPagamento: "2026-01-10"`
Then a API responde 201 com `{ divida, pagamento }`
And `divida.quitada` = false, `valorPago` = "30.00", `valorRestante` = "70.00" e `pagamento.valor` = "30.00"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "registra pagamento parcial e retorna saldo atualizado sem quitar"

### Scenario 2: Quitar o saldo restante
Given uma dívida em aberto de R$ 100,00 sem pagamentos
When o usuário envia `PATCH /api/dividas/:id/quitar`
Then é registrado um pagamento de R$ 100,00 com observação "Quitação do saldo restante"
And a dívida é marcada como quitada com `dataQuitacao` preenchida (RN-076)
And a resposta 200 traz `quitada: true` e `valorPago: "100.00"`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "quita dívida registrando pagamento do saldo restante"

### Scenario 3: Pagamento que zera o saldo quita automaticamente
Given uma dívida em aberto de R$ 100,00 com R$ 60,00 já pagos
When o usuário registra um pagamento de R$ 40,00
Then `sincronizarQuitacao` marca a dívida como quitada e grava `dataQuitacao`
And a resposta traz `valorRestante: "0.00"`
- **Evidência:** ⚠️ parcial — o fluxo é exercitado via `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "quita dívida registrando pagamento do saldo restante"; não há teste direto de `POST /pagamentos` que zere o saldo

### Scenario 4: Excluir o último pagamento reabre a dívida (RF-NOVO-O1)
Given uma dívida quitada de R$ 100,00 coberta por um único pagamento de R$ 100,00
When o usuário envia `DELETE /api/dividas/:id/pagamentos/:pagamentoId`
Then o pagamento é removido e a dívida é reaberta (`quitada: false`, `dataQuitacao: null`)
And a resposta 200 traz `valorPago: "0.00"` e `valorRestante: "100.00"`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "reabre dívida quitada ao excluir o último pagamento (RF-NOVO-O1)"

### Scenario 5: Rejeitar pagamento acima do saldo ou com data futura
Given uma dívida em aberto com saldo restante de R$ 70,00
When o usuário registra um pagamento de R$ 80,00
Then a API responde 400 com "Valor do pagamento não pode ser maior que o saldo restante"
And um pagamento com data futura responde 400 com "Data do pagamento não pode ser futura"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Bloquear pagamento ou quitação de dívida já quitada
Given uma dívida já quitada
When o usuário envia `PATCH /api/dividas/:id/quitar` (ou `POST /pagamentos`)
Then a API responde 400 com "Dívida já está quitada"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "bloqueia quitação de dívida já quitada" (caminho de `POST /pagamentos` sem teste)

### Scenario 7: Regras de reabertura manual
Given uma dívida quitada cujo total foi coberto por pagamentos
When o usuário envia `PATCH /api/dividas/:id/reabrir`
Then a API responde 400 com "Dívida quitada por pagamentos parciais. Remova um pagamento para reabrir"
And uma dívida quitada sem pagamentos é reaberta com 200 (`quitada: false`, `dataQuitacao: null`)
And uma dívida em aberto responde 400 com "Dívida já está em aberto"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Isolamento de pagamentos por usuário
Given um pagamento que pertence a uma dívida de outro usuário
When o usuário autenticado envia `DELETE /api/dividas/:id/pagamentos/:pagamentoId`
Then a API responde 404 com "Dívida não encontrada" (dívida alheia) ou "Pagamento não encontrado" (pagamento que não pertence à dívida/usuário)
And sem token as rotas respondem 401
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
