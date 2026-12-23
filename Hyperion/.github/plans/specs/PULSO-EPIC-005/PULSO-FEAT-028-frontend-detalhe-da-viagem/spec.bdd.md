# Spec BDD — Frontend — detalhe da viagem

## Feature: Página `/trips/:id`

### Scenario 1: Carregar detalhe com totais em BRL e na moeda local
Given uma viagem do usuário em USD com `totalBrl = 1120.00` e cotação USD `bid = 5.60`
When o usuário acessa `/trips/:id`
Then o título mostra "Viagem para {destino}", com os selos da moeda e "Data prevista: Mês/aaaa"
And a barra lateral mostra "Total na moeda (USD)" = US$ 200,00 (`totalBrl ÷ bid`), "Total convertido (BRL)" = R$ 1.120,00, "1 USD = R$ 5,60" e "Atualizado em dd/MM/aaaa às HH:mm"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado (`calcTripTotalInCurrency` em `Codigo/Pulso/web/src/utils/tripDetailUtils.js` também sem teste)

### Scenario 1b: Cotação indisponível (PULSO-TASK-214 / BUG-19)
Given uma viagem do usuário em USD e `GET /moedas/cotacoes` falhando (ex.: `502`)
When o usuário acessa `/trips/:id`
Then a página carrega normalmente, sem toast de erro e sem redirecionar para `/trips`
And a barra lateral mostra "Cotação indisponível" e "Total na moeda (USD)" = "—" (o total em BRL não é exibido como se fosse moeda local)
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx` › "TripDetailPage" › "carrega o detalhe sem cotação e mostra \"Cotação indisponível\" (PULSO-TASK-214 / BUG-19)"

### Scenario 1c: Pretensões na moeda da viagem (PULSO-TASK-215 / PRD-11, RN-070/RF-040)
Given uma viagem em USD com uma pretensão legada de R$ 500,00 e uma nova de US$ 100,00, cotação `bid = 5`
When o usuário acessa `/trips/:id`
Then a tabela mostra "Valor estimado (USD)", cada pretensão na moeda da viagem (US$ 100,00) com "≈ R$ 500,00" abaixo e o total US$ 200,00 com "≈ R$ 1.000,00"
And a barra lateral usa `totalMoeda`/`totalBrl` da API; com `cotacaoIndisponivel` os totais que dependem da cotação aparecem como "—"/"Cotação indisponível"
And o modal "Nova Pretensão"/"Editar Pretensão" rotula "Valor estimado (USD)", mostra "≈ R$ … (conversão aproximada em BRL)" quando há cotação (ou "Cotação indisponível para converter em R$") e a prévia do total na moeda da viagem
And ao editar uma pretensão legada sem mexer no valor o modal mostra "Registrado como R$ …" e não reenvia o valor (mantém a moeda do registro); viagem de grupo continua com o valor em BRL
- **Evidência:** `Codigo/Pulso/web/tests/unit/pages/tripsPage.test.jsx` › "exibe pretensões na moeda da viagem com conversão em R$ (PULSO-TASK-215 / PRD-11)"; `Codigo/Pulso/web/tests/unit/components/tripExpenseFormModal.test.jsx`; `Codigo/Pulso/web/tests/unit/utils/tripDetailUtils.test.js`

### Scenario 2: Breakdown por categoria
Given pretensões em mais de uma categoria
When a barra lateral é renderizada
Then o "Breakdown por categoria" agrupa por categoria (somando o valor em BRL de cada pretensão, `valorBrl`), ordena do maior para o menor valor e mostra o percentual com vírgula (ex.: "62,5%")
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/tripDetailUtils.test.js` (⚠️ parcial: soma em BRL por moeda; ordenação/percentual sem teste)

### Scenario 3: Criar, editar e excluir pretensão
Given a seção "Pretensões de gastos"
When o usuário salva uma pretensão com valor maior que zero, edita uma existente ou confirma "Excluir pretensão?"
Then o modal mostra a prévia "Total da viagem com esta pretensão:" e, ao salvar, a página usa a viagem retornada pela API (sem novo fetch)
And aparecem os toasts "Pretensão adicionada!", "Pretensão atualizada!" ou "Pretensão removida!"; valor vazio ou zero bloqueia com "Informe um valor estimado maior que zero."
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js` (texto de `deleteTripExpenseMessage`) (⚠️ parcial: fluxo sem teste)

### Scenario 4: Observações com link e checklist
Given a seção "Observações"
When o usuário cria ou edita uma observação com título, link e/ou itens de checklist, ou a exclui
Then título vazio bloqueia o envio no campo; link inválido mostra "Informe uma URL válida para o link."
And links abrem em nova aba com `rel="noopener noreferrer"`; os toasts são "Observação adicionada!", "Observação atualizada!" e "Observação removida!"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Meta vinculada
Given uma viagem com ou sem meta
When o card de meta é renderizado
Then sem meta aparece "Nenhuma meta vinculada" com a ação "Vincular meta", que abre o `TripFormModal` com o vínculo de meta já ligado
And com meta mostra "R$ {valorAtual} de R$ {valorAlvo} ({percentual}%)"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Estimativas de transporte por origem
Given a origem salva em `localStorage` (`pulso_trip_origin_id`, padrão `GRU`)
When o usuário troca a origem no `TripOriginPicker`
Then a nova origem é salva e `GET /viagens/:id/media-passagem?origem=` é refeito (com "Consultando passagens..." durante a carga)
And os cards Avião/Ônibus/Trem mostram valor e fonte ("Cotação ao vivo", "Mercado ao vivo" ou "Estimativa"); o trem indisponível mostra "Indisponível nesta rota"; sem nenhum insight a seção some
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Viagem inexistente ou de outro usuário (segurança)
Given um `:id` inexistente ou de outro usuário
When o usuário acessa `/trips/:id`
Then a API responde `404` "Viagem não encontrada"; a página mostra esse toast e redireciona para `/trips` (`replace`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Bandeiras e layout responsivo
Given telas largas e estreitas
When a página de viagens ou de detalhe é exibida
Then `CurrencyFlag` usa a bandeira circular (`circle-flags`) mapeada pelo código da moeda; moeda sem mapeamento mostra as 2 primeiras letras do código
And `trips.css` reorganiza o layout nos breakpoints de 1100px e 720px
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
