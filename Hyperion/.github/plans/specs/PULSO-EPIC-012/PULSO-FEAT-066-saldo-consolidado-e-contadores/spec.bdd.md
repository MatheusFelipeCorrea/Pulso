# Spec BDD — Saldo consolidado e contadores

## Feature: Resumo `GET /api/dividas/resumo`

### Scenario 1: Resumo com saldo restante por direção e contadores
Given um usuário com uma dívida "me devem" de R$ 100,00 sem pagamentos
And uma dívida "eu devo" de R$ 50,00 com R$ 20,00 já pagos
And o repositório conta 1 em "Me devem", 1 em "Eu devo" e 3 em "Quitadas"
When ele envia `GET /api/dividas/resumo`
Then a API responde 200 com `meDevem: { total: "100.00", quantidade: 1 }`
And `euDevo: { total: "30.00", quantidade: 1 }`
And `saldoLiquido: "70.00"` (RN-080: me devem − eu devo; negativo quando devo mais, ex.: `"-15.20"`) (PULSO-TASK-212)
And `contadores: { meDevem: 1, euDevo: 1, quitadas: 3 }`
And a tela de Dívidas mostra o card "Saldo líquido" com sinal e legenda "A receber" / "A pagar" / "Tudo equilibrado"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "calcula resumo com saldo restante e contadores", "saldo líquido fica negativo quando devo mais do que me devem (RN-080, PULSO-TASK-212)"; `Codigo/Pulso/web/tests/unit/components/debtSummaryCards.test.jsx` › "DebtSummaryCards — saldo líquido (RN-080, PULSO-TASK-212)"

### Scenario 2: Usuário sem dívidas ativas
Given um usuário sem dívidas em aberto
When ele envia `GET /api/dividas/resumo`
Then a resposta traz `meDevem` e `euDevo` com `total: "0.00"` e `quantidade: 0`
And `saldoLiquido: "0.00"`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/debtService.test.js` › "debtService" › "saldo líquido é zero sem dívidas em aberto (PULSO-TASK-212)"

### Scenario 3: Dívida totalmente paga mas ainda não sinalizada sai do saldo
Given uma dívida com `quitada: false` cujos pagamentos já cobrem o valor total
When o resumo é calculado
Then `sincronizarQuitacao` marca a dívida como quitada (com `dataQuitacao`)
And ela não entra nos totais nem na quantidade de ativas
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Contadores por aba usam a quitação efetiva
Given um usuário com dívidas abertas nas duas direções e dívidas quitadas
And uma dívida com flag `quitada: false` mas saldo restante zero
When os contadores são calculados (`contarPorAba`)
Then a dívida com saldo zero é contada em `quitadas`
And as demais abertas são contadas em `meDevem` ou `euDevo` conforme a direção
- **Evidência:** ⚠️ Lacuna: sem teste automatizado (repository não testado; o service usa mock)

### Scenario 5: Listagem sincroniza quitação antes de filtrar a aba
Given uma dívida "me devem" totalmente paga com `quitada: false` no banco
When o usuário lista `GET /api/dividas?direcao=ME_DEVEM&quitada=false`
Then a dívida é sincronizada como quitada e removida do resultado da aba "Me devem"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Resumo restrito ao usuário autenticado
Given dois usuários com dívidas distintas
When cada um envia `GET /api/dividas/resumo`
Then os totais e contadores consideram apenas dívidas com o `usuarioId` do token
And uma requisição sem token responde 401 com "Token não fornecido ou inválido."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
