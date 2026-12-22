# Spec BDD — QA — testes de grupos

## Feature: O que a suíte de testes de grupos garante

### Scenario 1: Código de convite normalizado e validado
Given o service de grupos da API
When `normalizarCodigoConvite(" pulso-x7k2 ")` é chamado
Then o resultado é `PULSO-X7K2`
And `CODIGO_REGEX` aceita `PULSO-X7K2` e rejeita `PULSO-X7`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` › "normaliza código de convite"

### Scenario 2: Modo de divisão persistido e protegido
Given o repository mockado
When `atualizarModoDivisao("usr-1", "grupo-1", "IGUAL")` é chamado por um membro
Then o repository recebe `{ modoDivisao: "IGUAL" }` e o retorno tem `modoDivisao: "IGUAL"`
And para um usuário fora do grupo a chamada rejeita com `statusCode: 404`
And no web, `atualizarModoDivisaoGrupo` faz `PATCH /grupos/grupo-1/modo-divisao`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` › "atualiza o modo de divisão do grupo", "rejeita atualizar modo de divisão se o usuário não pertence ao grupo"; `Codigo/Pulso/web/tests/unit/services/grupoService.test.js` › "atualiza o modo de divisão do grupo"

### Scenario 3: Upload de imagem valida formato e tamanho
Given o storage de imagem de grupo
When recebe um PDF ou um PNG de 3 MB
Then lança `AppError` (a mensagem do tamanho contém "2 MB")
And um JPG válido fora da Vercel e sem token é salvo localmente em `/api/uploads/grupos/grp-1-*.jpg`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoImageStorageService.test.js` › "rejeita formato inválido", "rejeita arquivo acima de 2 MB", "salva localmente fora da Vercel"

### Scenario 4: Saldos RF-095
Given Ana (300) e Bruno (100), total 400
When `calcularSaldosViagem` roda em `PRETENSAO` e em `IGUAL`
Then em `PRETENSAO` Ana tem saldo 300 ("deve"); em `IGUAL` Ana fica com crédito e Bruno deve
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js` › "modo PRETENSAO mantém total declarado", "modo IGUAL calcula crédito e débito"

### Scenario 5: Utilitários de convite no web
Given os helpers de `groupInvite.js`
When formatam `x7k2`, validam `PULSO-AB1` e montam o link de `PULSO-AB12`
Then retornam `PULSO-X7K2`, `false` e um link que termina em `/groups/join/PULSO-AB12`
And um link legado `?convite=` é exibido como `pulsoapp.com/groups/join/PULSO-AB12`
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/groupInvite.test.js` › "formata input do código", "detecta código completo", "monta link de convite", "formata link de convite para exibição"

### Scenario 6: E2E de acesso e criação
Given o app rodando
When um visitante sem sessão abre `/groups`
Then é redirecionado para `/login`
And com `E2E_API_READY=1` e o usuário demo logado, o modal "Criar novo grupo" mostra "Escolher da galeria" e "JPG, PNG ou WEBP", e o admin vê "Alterar foto" no detalhe
- **Evidência:** `Codigo/Pulso/web/e2e/groups.spec.js` › "redireciona visitante não autenticado", "modal criar grupo exibe seletor de foto", "detalhe do grupo — admin vê alterar foto"

### Scenario 7: Criação e entrada por código (PULSO-TASK-227)
Given o repository de grupos mockado
When um usuário cria um grupo ou entra com um código de convite
Then o grupo é criado com o usuário como criador e código no formato `PULSO-XXXX`
And código inválido ou inexistente responde `404` "Código inválido ou grupo não encontrado"; quem já é membro não é adicionado de novo; o novo membro entra como `MEMBRO` e o grupo é avisado
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.fluxos.test.js` › "criação e entrada por código"; `Codigo/Pulso/web/tests/unit/components/joinGroupModal.test.jsx` › "JoinGroupModal (PULSO-TASK-227 / PULSO-FEAT-045)"

### Scenario 8: Membros — sair, remover e alterar papel (RN-113, RN-114)
Given um grupo com um admin e um membro comum
When membros saem, são removidos ou têm o papel alterado
Then o único admin não sai enquanto houver outros membros, o último membro ao sair exclui o grupo e quem sai ou é removido perde a sala do chat
And o admin não remove a si mesmo, não rebaixa o único admin e não usa papel inválido; membro comum recebe `403`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.fluxos.test.js` › "membros (RN-113, RN-114)"

### Scenario 9: Metas do grupo e aportes (RN-119)
Given um grupo com metas
When o admin cria metas e os membros registram aportes
Then o limite de 5 metas ativas é respeitado (inclusive no lote) e metas sem valor ou prazo são recusadas
And o aporte que conclui a meta notifica o grupo; aporte com valor zero, sem data ou em meta inexistente não é gravado; quem não é membro recebe `404`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.fluxos.test.js` › "metas do grupo e aportes (RN-119)"; `Codigo/Pulso/api/tests/unit/repositories/grupoRepository.criarAporte.test.js` (conclusão com `concluidaEm`, PULSO-TASK-180)

### Scenario 10: Chat do grupo
Given um membro do grupo
When envia ou lista mensagens
Then a mensagem é aparada, gravada e transmitida em `chat:message` para a sala do grupo; mensagem vazia ou acima de 2000 caracteres responde `400`
And a listagem é paginada e só membros a acessam; no web, `mesclarMensagensChat` une histórico e polling sem duplicar e em ordem cronológica
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.fluxos.test.js` › "chat do grupo"; `Codigo/Pulso/web/tests/unit/utils/groupDetailUtils.test.js` › "groupDetailUtils — mesclarMensagensChat (PULSO-TASK-227)"
