# Spec BDD — Frontend — página e componentes

## Feature: Tela `/expense-split`

### Scenario 1: Abrir a página carrega resumo, ativas e histórico
Given um usuário autenticado
When acessa `/expense-split` (pela sidebar "Divisão de Despesas")
Then a página dispara em paralelo `GET /divisoes/resumo`, `GET /divisoes/ativas` e `GET /divisoes/historico?pagina=1`, cada um com seu spinner e cancelamento via `AbortController`
And falhas exibem toast com a mensagem da API ou "Erro ao carregar resumo" / "Erro ao carregar divisões ativas" / "Erro ao carregar histórico"
And sem sessão, `ProtectedRoute` impede o acesso à tela
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Cards de resumo
Given o resumo `{ meDevem: 40, euDevo: 30, saldo: 10 }`
When a página renderiza
Then aparecem os cards "Me devem" (Total que vão me pagar), "Eu devo" (Total que preciso pagar) e "Saldo" com "+R$ 10,00" e legenda "a receber"
And com saldo negativo a legenda é "a pagar"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Estados vazios e histórico
Given um usuário sem divisões ativas
When a página termina de carregar
Then aparece o empty state "Nenhuma divisão ativa. Racha alguma conta!" com a ação "Criar divisão"
And a seção "Histórico" só aparece quando há quitadas (`total > 0`), é colapsável e mostra a paginação apenas se houver mais de uma página
And cada linha do histórico mostra "{pagador} pagou", avatares dos participantes, o selo "Todos pagaram" e só a ação "Ver detalhes"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Criar ou editar divisão pelo formulário
Given o modal "Nova Divisão de Despesa" aberto
When o usuário preenche descrição, valor, data, categoria, quem pagou ("Eu paguei" ou "Outra pessoa"), participantes e o tipo (igualitária ou personalizada)
Then o preview mostra a parte de cada um com o mesmo `splitEqual` da API (ordem: outros e "Você" por último)
And o envio valida no cliente "Informe uma descrição.", "Informe um valor total maior que zero.", "Adicione ao menos 1 participante além de você." e "Informe o nome de quem pagou."
And em sucesso fecha o modal, mostra o toast "Divisão criada!" (ou "Divisão atualizada!") e recarrega resumo, ativas e histórico
And erros da API aparecem no próprio formulário e em toast
And na edição a categoria vem pré-selecionada pelo ícone/cor salvos e, se nenhuma for escolhida, `icone`/`cor` não são enviados (ficam como estão)
And na edição `valorTotal`, `tipo`, `participantes`, `pagoPor` e `valorOrganizador` só são enviados se algum deles mudou; editar só o título de uma divisão com pagamento registrado funciona (PULSO-TASK-194)
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/expenseSplitUtils.test.js` › "splitEqual", "validarSomaPersonalizada", "montarPayloadEdicaoDivisao (PULSO-TASK-194)" (⚠️ parcial: só helpers; o modal não tem teste)

### Scenario 5: Card de divisão ativa e marcar como pago
Given uma divisão ativa em que "Você" pagou a conta e "João" está pendente
When o card é exibido
Then mostra "Você pagou" e lista apenas quem não pagou a conta, com selo "Pago"/"Pendente"
And o botão "Marcar João como pago" chama `PATCH .../pagar`, mostra o toast "João marcado como pago!" e recarrega a página
And o botão "Lembrar de cobrar" só aparece se houver pendentes
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/expenseSplitUtils.test.js` › "getParticipantesVisiveis" › "remove quem pagou a conta da lista visível"; "getPagador" › "usa divisao.pagador quando disponível", "deriva o pagador a partir dos participantes quando pagador não vem pronto" (⚠️ parcial: componente sem teste)

### Scenario 6: Criar lembrete de cobrança
Given o modal "Lembrar de Cobrar" aberto para uma divisão
When o usuário mantém os pendentes pré-selecionados, escolhe "Quando lembrar?" (padrão "Em 2 dias"), opcionalmente "Repetir?" e "Adicionar ao Google Calendar" (desabilitado se o Google não estiver conectado)
Then o preview mostra "Cobrar {nomes}", o total selecionado e a data
And "Criar Lembrete" envia `{ participanteIds, dataVencimento, repetirCadaDias, sincronizarGoogle }` e mostra o toast "Lembrete de cobrança criado no Calendário!"
And sem nenhum pendente selecionado o botão fica desabilitado
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Excluir divisão
Given uma divisão ativa
When o usuário clica em "Excluir divisão" e confirma em "Excluir divisão?" ("Tem certeza que deseja excluir \"{titulo}\"? Esta ação não pode ser desfeita.")
Then `DELETE /divisoes/:id` é chamado, aparece o toast "Divisão excluída!" e a página recarrega
And erros da API (ex.: divisão quitada) aparecem em toast
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Ver detalhes
Given uma divisão ativa ou quitada
When o usuário clica em "Ver detalhes"
Then o modal mostra valor total, número de participantes, status ("Em aberto"/"Quitada"), data, quem pagou, observação, a linha do tempo "Participantes (x/y pagos)" e "Quitada em" quando houver
And para cada participante `PAGO` que não pagou a conta há a ação "Desfazer pagamento" (PULSO-TASK-197)
When o usuário clica em "Desfazer pagamento" de "João"
Then um diálogo pede confirmação ("Desfazer pagamento?"), avisando que a divisão volta a ficar em aberto se estiver quitada
And só ao confirmar o client chama `PATCH /api/divisoes/:id/participantes/:participanteId/despagar`, mostra o toast de sucesso, atualiza o modal e recarrega resumo, ativas e histórico
And ao cancelar nada é alterado
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/expenseSplitUndoPayment.test.jsx` › "Desfazer pagamento pela UI (PULSO-TASK-197)" (⚠️ parcial: os demais campos do modal seguem sem teste)
