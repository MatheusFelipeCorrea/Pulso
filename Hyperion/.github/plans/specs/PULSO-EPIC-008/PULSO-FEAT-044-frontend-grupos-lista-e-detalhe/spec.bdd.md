# Spec BDD — Frontend — grupos lista e detalhe

## Feature: Telas de grupos (`/groups` e `/groups/:id`)

### Scenario 1: Criar grupo pela lista
Given um usuário autenticado em `/groups`
When ele clica em "Novo Grupo", informa o nome, escolhe opcionalmente uma foto (JPG, PNG ou WEBP) e confirma
Then o grupo é criado (e a foto enviada em seguida, se houver), aparece o toast "Grupo criado com sucesso!" e a lista é recarregada
And o modal de convite do novo grupo é aberto
- **Evidência:** ⚠️ parcial: `Codigo/Pulso/web/e2e/groups.spec.js` › "modal criar grupo exibe seletor de foto" (só abre o modal; roda apenas com `E2E_API_READY`)

### Scenario 2: Entrar por código com preview
Given o modal "Entrar em um Grupo" aberto
When o usuário digita `x7k2`
Then o campo vira `PULSO-X7K2` e, após 450 ms, o preview mostra nome, quantidade de membros, avatares e "Criado por"
And o botão muda para "Entrar neste grupo"; ao clicar, o usuário entra e é levado a `/groups/:id`
And se já for membro, aparece "Você já faz parte deste grupo" e o botão "Ir para o grupo"
And com código incompleto aparece "Digite o código completo para buscar o grupo"
- **Evidência:** ⚠️ parcial: `Codigo/Pulso/web/tests/unit/utils/groupInvite.test.js` › "formata input do código", "detecta código completo" (só utilitários)

### Scenario 3: Link de convite
Given um link `/groups/join/PULSO-AB12`
When um usuário autenticado o abre
Then ele é redirecionado para `/groups?convite=PULSO-AB12` e o modal de entrada abre preenchido
And no modal de convite, o link exibido é `<host>/groups/join/PULSO-AB12` e há QR code, WhatsApp e Instagram
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/groupInvite.test.js` › "monta link de convite", "formata link de convite para exibição"

### Scenario 4: Painel do grupo e divisão RF-095
Given o admin em `/groups/:id` com viagem vinculada
When ele alterna entre "Por pretensão" e "Divisão igual"
Then a UI atualiza na hora (otimista) e persiste via `PATCH /grupos/:id/modo-divisao`
And se a API falhar, volta ao modo anterior e mostra "Não foi possível salvar o modo de divisão"
And ao tentar adicionar pretensão sem viagem aparece "Vincule uma viagem ao grupo antes de adicionar pretensões."
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js` › "modo PRETENSAO mantém total declarado", "modo IGUAL calcula crédito e débito"; `Codigo/Pulso/web/tests/unit/services/grupoService.test.js` › "atualiza o modo de divisão do grupo"

### Scenario 5: Chat no detalhe
Given o card "Chat do grupo"
When o usuário envia uma mensagem
Then a lista é atualizada com o retorno da API e o rascunho é limpo
And se houver mais páginas, aparece "Carregar mensagens anteriores", que acrescenta as mais antigas no topo
And sem mensagens aparece "Nenhuma mensagem ainda"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Erro ao abrir grupo inexistente ou sem acesso
Given um usuário que não é membro do grupo `X`
When ele acessa `/groups/X`
Then aparece um toast com a mensagem da API ("Grupo não encontrado") e ele volta para `/groups`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Ações conforme o papel
Given um usuário com papel `ADMIN`
Then ele vê "Excluir" no card, "Alterar foto", "Editar grupo", "Excluir grupo", gerenciar membros e "Gerar novo código"
And ele vê "Vincular viagem", "Nova meta"/"Criar meta do grupo" e consegue alternar o modo de divisão (RN-114)
Given um usuário com papel `MEMBRO`
Then ele vê apenas "Sair" no card e "Sair do grupo" no detalhe
And não vê "Vincular viagem" nem "Nova meta"/"Criar meta do grupo", e o seletor de modo de divisão aparece desabilitado
And continua vendo "Adicionar minha pretensão" e "Fazer meu aporte"
- **Evidência:** ⚠️ parcial: `Codigo/Pulso/web/e2e/groups.spec.js` › "detalhe do grupo — admin vê alterar foto" (só o admin; condicionado a `E2E_API_READY`); `Codigo/Pulso/web/tests/unit/components/groupDetailAdminControls.test.jsx` (viagem, divisão e metas — PULSO-TASK-178)

### Scenario 9: Admin edita e desvincula a viagem do grupo (PULSO-TASK-182)
Given o admin em `/groups/:id` com viagem vinculada
When ele clica em "Editar viagem" no card da viagem
Then abre o modal "Editar viagem do grupo" preenchido com destino, moeda e data prevista
And ao salvar, a página chama `PATCH /grupos/:id/viagem` e mostra "Viagem do grupo atualizada!"
When ele clica em "Desvincular" no modal
Then aparece a confirmação "Desvincular viagem?" avisando que as pretensões dos membros serão apagadas
And ao confirmar, a página chama `DELETE /grupos/:id/viagem` e mostra "Viagem desvinculada do grupo."
Given um usuário com papel `MEMBRO`
Then o botão "Editar viagem" não aparece
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/groupTripEdit.test.jsx`

### Scenario 10: Pretensões da viagem do grupo na moeda local (PULSO-TASK-234)
Given um grupo com viagem em `USD`, uma pretensão antiga em BRL (R$ 500) e uma nova em USD (US$ 100), cotação R$ 5,00
When o membro abre o detalhe do grupo
Then cada pretensão aparece em `US$ 100,00` com "≈ R$ 500,00" abaixo, e o "TOTAL DO GRUPO" mostra `US$ 200,00` com "≈ R$ 1.000,00"
And "Adicionar minha pretensão" abre o modal com "Valor estimado (USD)" e o preview no total em USD
When a cotação está indisponível
Then o card não quebra: os valores na moeda local aparecem, o total e os saldos em R$ mostram "—" e "Cotação indisponível"
And numa viagem em BRL tudo continua em R$, sem "≈"
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/groupTripCurrency.test.jsx`

### Scenario 8: Visitante não autenticado
Given um visitante sem sessão
When ele acessa `/groups`
Then é redirecionado para `/login`
- **Evidência:** `Codigo/Pulso/web/e2e/groups.spec.js` › "redireciona visitante não autenticado"
