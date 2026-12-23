# Spec BDD — Viagem compartilhada e divisão RF-095

## Feature: Viagem do grupo, pretensões e modo de divisão

### Scenario 1: Vincular viagem e registrar pretensão
Given um grupo sem viagem e o admin do grupo autenticado
When ele envia `POST /api/grupos/:id/viagem` com `{ "destino": "Lisboa", "moeda": "eur", "dataPrevista": "2027-03-10" }`
Then a API responde 201 com `viagem` preenchida (moeda `EUR`, `totalGrupo: "0.00"`)
When ele envia `POST /api/grupos/:id/viagem/despesas` com `{ "categoria": "HOSPEDAGEM", "valorEstimado": 300 }`
Then a API responde 201 e `viagem.membros` traz o membro com a pretensão e `total: "300.00"`, e `viagem.totalGrupo` é `"300.00"`
And os demais membros recebem `GRUPO_ATIVIDADE` "<nome> adicionou pretensão no grupo."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 1b: Pretensão da viagem do grupo na moeda local (RN-070/RF-040, PRD-11 — PULSO-TASK-234)
Given a viagem do grupo com `moeda: "USD"`, cotação USD = R$ 5,00, e uma pretensão antiga de `500.00` gravada com `moedaValor: "BRL"`
When um membro envia `POST /api/grupos/:id/viagem/despesas` com `{ "categoria": "PASSEIOS", "valorEstimado": 100 }`
Then a pretensão é gravada com `valorEstimado: 100` e `moedaValor: "USD"` (moeda da viagem do grupo)
And cada pretensão em `viagem.membros[].despesas` traz `moedaValor`, `valorBrl` e `valorMoeda` (a antiga: `valorBrl "500.00"`, `valorMoeda "100.00"`; a nova: `valorBrl "500.00"`, `valorMoeda "100.00"`)
And `viagem.totalGrupo` (BRL, base do RF-095) é `"1000.00"`, `viagem.totalGrupoMoeda` é `"200.00"` e cada membro traz `total` (BRL) e `totalMoeda`
And editar só a descrição (reenviando o mesmo valor) mantém a moeda do registro; mudar o valor grava na moeda da viagem
And no detalhe do grupo o modal "Valor estimado (USD)" digita na moeda da viagem, e os cards e o "TOTAL DO GRUPO" mostram `US$` com "≈ R$" abaixo
When a cotação falha
Then a resposta não quebra: `cotacaoIndisponivel: true`, `valorBrl: null` nos itens sem conversão, o total e os saldos em R$ aparecem como "—" com "Cotação indisponível"
And viagens em BRL (e pretensões antigas sem conversão) continuam exibidas em R$ como antes, sem consultar cotação
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.pretensoesMoeda.test.js`, `Codigo/Pulso/api/tests/unit/utils/grupoMapper.test.js`, `Codigo/Pulso/web/tests/unit/components/groupTripCurrency.test.jsx`, `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js` › "total da viagem do grupo na moeda local (PULSO-TASK-234)"

### Scenario 2: Alternar o modo de divisão (RF-095)
Given o admin de um grupo com `modoDivisao: "PRETENSAO"`
When ele envia `PATCH /api/grupos/:id/modo-divisao` com `{ "modoDivisao": "IGUAL" }`
Then a API responde 200 com `modoDivisao: "IGUAL"` persistido no grupo
And um valor diferente de `PRETENSAO`/`IGUAL` é recusado com 400 "Modo de divisão deve ser PRETENSAO ou IGUAL"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` › "atualiza o modo de divisão do grupo"; `Codigo/Pulso/web/tests/unit/services/grupoService.test.js` › "atualiza o modo de divisão do grupo"

### Scenario 3: Cálculo de saldos por modo
Given os membros Ana (pretensão 300) e Bruno (pretensão 100), total 400
When o saldo é calculado em `PRETENSAO`
Then Ana "deve" 300 e Bruno "deve" 100
When o saldo é calculado em `IGUAL`
Then a parte igual é 200; Ana fica com crédito de 100 e Bruno deve 100
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js` › "modo PRETENSAO mantém total declarado", "modo IGUAL calcula crédito e débito"

### Scenario 4: Só uma viagem por grupo
Given um grupo que já tem viagem vinculada
When um membro envia `POST /api/grupos/:id/viagem`
Then a API responde 400 "Este grupo já possui uma viagem vinculada"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Erros de validação da viagem e da pretensão
Given um membro de um grupo
When ele vincula viagem sem `destino` ou sem `dataPrevista` e sem `viagemId`
Then a API responde 400 "Destino é obrigatório" ou "Data prevista é obrigatória"
When ele usa um `viagemId` que não é seu
Then a API responde 404 "Viagem não encontrada"
When ele cria pretensão com o grupo ainda sem viagem
Then a API responde 404 "Este grupo não possui viagem vinculada"
When ele cria pretensão com `valorEstimado` ≤ 0 ou categoria fora da lista
Then a API responde 400
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Pretensão de outro membro não pode ser alterada
Given a pretensão P criada pelo membro A
When o membro B chama `PATCH` ou `DELETE /api/grupos/:id/viagem/despesas/P`
Then a API responde 404 "Pretensão não encontrada"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Gestão da viagem e do modo de divisão é exclusiva do admin (RN-114)
Given um membro com papel `MEMBRO`
When ele chama `POST`, `PATCH` ou `DELETE /api/grupos/:id/viagem` ou `PATCH /api/grupos/:id/modo-divisao`
Then a API responde 403 "Apenas administradores podem realizar esta ação" e nada é gravado
And no front o botão "Vincular viagem" não aparece e o seletor de modo de divisão fica desabilitado (só leitura)
And o membro comum continua adicionando, editando e excluindo as próprias pretensões
Given o admin
When ele chama `DELETE /api/grupos/:id/viagem`
Then a API responde 200, a viagem e as pretensões são removidas e os membros recebem "A viagem foi desvinculada do grupo."
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` › "membro comum não troca o modo de divisão (403)", "membro comum não vincula viagem (403)", "admin vincula viagem"; `Codigo/Pulso/web/tests/unit/components/groupDetailAdminControls.test.jsx` (PULSO-TASK-178). Editar/desvincular ainda sem teste.

### Scenario 8: Não membro não acessa a viagem do grupo
Given um usuário que não participa do grupo
When ele chama `PATCH /api/grupos/:id/modo-divisao`, `POST /api/grupos/:id/viagem/despesas` ou `GET /api/grupos/:id/viagem/media-passagem`
Then a API responde 404 "Grupo não encontrado"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` › "rejeita atualizar modo de divisão se o usuário não pertence ao grupo" (só para modo de divisão)
