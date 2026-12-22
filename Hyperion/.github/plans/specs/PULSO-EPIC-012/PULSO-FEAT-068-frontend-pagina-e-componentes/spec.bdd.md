# Spec BDD — Frontend — página e componentes

## Feature: Tela `/debts` com abas, resumo, filtros e modais

### Scenario 1: Abrir a página de dívidas
Given um usuário autenticado
When ele acessa `/debts` pela sidebar ("Dívidas")
Then a página exibe o título "Dívidas", o botão "Novo Empréstimo", os cards "Me devem" e "Eu devo" com total e quantidade de empréstimos ativos
And as abas "Me devem", "Eu devo" e "Quitadas" mostram os contadores do resumo, com "Me devem" ativa por padrão
And sem dívidas na aba aparece o estado vazio ("Ninguém te deve ainda", "Ninguém te emprestou ainda" ou "Nenhuma dívida quitada")
- **Evidência:** ⚠️ Lacuna: sem teste automatizado de renderização da página

### Scenario 2: Registrar um novo empréstimo
Given o modal "Novo Empréstimo" aberto
When o usuário escolhe "Emprestei" (me devem), informa nome, valor, data e, opcionalmente, prazo e observação, e clica em "Registrar"
Then o resumo do formulário mostra "{Pessoa} te deve" / "R$ X" (ou "Você deve R$ X" / "para {Pessoa}" em "Peguei emprestado")
And o client chama `POST /dividas`, exibe o toast "Empréstimo registrado!" e recarrega resumo e lista
And sem nome, com valor ≤ 0 ou com prazo ligado sem data, o modal mostra "Informe o nome da pessoa.", "Informe um valor maior que zero." ou "Selecione o prazo de devolução."
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/debtStatusUtils.test.js` › "debtStatusUtils" › "gera texto-resumo por direção da dívida"; `Codigo/Pulso/web/tests/unit/services/debtService.test.js` › "services/debtService" › "resume e muta dividas incluindo pagamentos e reabertura" (⚠️ parcial: modal sem teste)

### Scenario 3: Trocar de aba e aplicar filtros
Given o usuário na aba "Eu devo" com filtros de busca, períodos e status preenchidos
When ele clica em "Filtrar"
Then a requisição vai para `GET /dividas` com `direcao=EU_DEVO`, `quitada=false`, `status` e datas no formato `YYYY-MM-DD`
And na aba "Quitadas" a requisição usa `quitada=true` e descarta o filtro de status
And os headers de paginação viram `{ total, paginas, pagina }` (com fallback quando ausentes)
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/debtFilters.test.js` › "debtFilters" › "constrói payload da API para quitadas e abas ativas"; `Codigo/Pulso/web/tests/unit/services/debtService.test.js` › "services/debtService" › "busca dividas com filtros e fallback de headers"

### Scenario 4: Badges de status do card (RN-078)
Given hoje é 15/06/2026
When um card de dívida aberta tem prazo em 14/06, 15/06, 17/06 ou 25/06
Then o badge mostra "Vencida há 1 dia" (vermelho), "Vence hoje" (vermelho), "Vence em 2 dias" (amarelo) ou "Vence em 10 dias" (verde)
And dívida quitada mostra "Quitada em dd/MM/yyyy" e dívida sem prazo mostra "Sem prazo definido"
And com pagamento parcial o badge acrescenta "· pago N%" (ou "Parcialmente pago · restam R$ X" quando sem prazo)
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/debtStatusUtils.test.js` › "debtStatusUtils" › "retorna status vencida, hoje e em 2 dias" / "retorna status futuro em dias" / "retorna status de dívida quitada com data formatada" / "retorna status sem prazo definido quando não há prazo" (⚠️ parcial: rótulos de pagamento parcial sem teste)

### Scenario 5: Registrar pagamento pelo modal
Given uma dívida aberta com saldo restante de R$ 70,00
When o usuário abre "Registrar pagamento" e informa R$ 70,00
Then o modal avisa "Este valor zera o saldo e a dívida irá para a aba Quitadas automaticamente."
And ao confirmar aparece o toast "Pagamento registrado e dívida quitada (saldo zerou)." (ou "Pagamento parcial registrado!" para valor menor)
And valor acima do saldo é bloqueado no cliente com "Valor não pode ser maior que o saldo restante."
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/debtBalanceUtils.test.js` › "debtBalanceUtils" › "calcula saldo restante com pagamentos parciais" (⚠️ parcial: modal sem teste)

### Scenario 6: Quitar, desfazer quitação e excluir pelo card
Given um card de dívida aberta
Then ele oferece "Marcar como paga", registrar pagamento, editar e excluir
When o usuário confirma "Marcar como quitada?"
Then o client chama `PATCH /dividas/:id/quitar` e exibe "Pagamento registrado e dívida quitada!"
And um card quitado não oferece editar, pagar nem excluir; "Desfazer quitação" só aparece quando a dívida não está coberta por pagamentos
And erros da API aparecem em toast com a mensagem do servidor
- **Evidência:** ⚠️ Lacuna: sem teste automatizado dos componentes `DebtCard`, `SettleDebtModal`, `ReopenDebtModal` e `DeleteDebtModal`

### Scenario 7: Ver detalhes e histórico de pagamentos
Given uma dívida com pagamentos registrados
When o usuário abre os detalhes
Then o modal mostra valor total, já pago, saldo restante, datas e a linha do tempo em ordem cronológica
And cada item descreve "{Pessoa} pagou R$ X" (me devem) ou "Você pagou R$ X para {Pessoa}" (eu devo)
And remover um pagamento pede confirmação "Remover pagamento?" e exibe "Pagamento removido!"
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/debtDetailsModal.test.js` › "getPaymentHistoryText" › "descreve pagamento recebido" / "descreve pagamento feito por mim" (⚠️ parcial: renderização e remoção sem teste)

### Scenario 8: Acesso restrito a usuários autenticados
Given um visitante sem sessão
When ele acessa `/debts`
Then o `ProtectedRoute` redireciona para `/login`, guardando a rota de origem
And uma notificação `DIVIDA_COBRANCA` clicada por usuário logado leva a `/debts`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado específico da rota `/debts`
