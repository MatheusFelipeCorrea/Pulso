# Spec BDD — Backend — API core de divisões

## Feature: CRUD autenticado de divisões em `/api/divisoes`

### Scenario 1: Criar divisão com organizador incluído automaticamente
Given um usuário autenticado
When envia `POST /api/divisoes` com `{ titulo: "Jantar no Outback", valorTotal: 120, tipo: "IGUAL", data: "2026-04-20", participantes: [{ nome: "joão" }], pagoPor: "VOCE" }`
Then a API responde `201` com a divisão mapeada (`status: "ATIVA"`, `quitadaEm: null`)
And são gravadas 2 linhas de participante: "João" (nome formatado) e "Você" (`ehOrganizador: true`)
And quem pagou a conta nasce com `pagouAConta: true` e `status: "PAGO"`, e o DTO expõe esse participante em `pagador`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarDivisao" › "divide igualmente entre participantes + organizador (RN-082), organizador paga"; `Codigo/Pulso/api/tests/unit/utils/expenseSplitMapper.test.js` › "mapDivisao" › "mapeia campos e identifica o pagador entre os participantes", "mapParticipante" › "sempre exibe \"Você\" para o participante organizador, ignorando o nome salvo"

### Scenario 2: Listar ativas e histórico paginado
Given um usuário com divisões `ATIVA` e `QUITADA`
When chama `GET /api/divisoes/ativas` e `GET /api/divisoes/historico?pagina=2&limite=10`
Then `ativas` retorna `200` com as divisões `ATIVA` ordenadas por `criadoEm` desc, com participantes
And `historico` retorna `200` com as `QUITADA` ordenadas por `quitadaEm` desc e os headers `X-Total-Count`, `X-Total-Pages` (mínimo 1) e `X-Current-Page`
And `limite` acima de 50 é rejeitado com `400` pelo schema Zod
- **Evidência:** ⚠️ Lacuna: sem teste automatizado (listagens, paginação e headers)

### Scenario 3: Editar campos simples
Given uma divisão `ATIVA` do usuário
When envia `PATCH /api/divisoes/:id` só com `{ titulo: "Novo título" }`
Then a API responde `200` com a divisão atualizada, sem recriar participantes
And isso vale mesmo com pagamento manual já registrado, e ícone/cor não enviados são preservados
When reenvia `participantes` (participantes recriados)
Then os lembretes de cobrança vinculados à divisão são removidos antes de recriar as linhas, sem sobrar lembrete órfão (PULSO-TASK-194)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "excluirDivisao / editarDivisao" › "permite editar campos simples (sem participantes/valorTotal) livremente", "edita só o título de divisão com pagamento manual sem mexer em participantes (PULSO-TASK-194)", "remove os lembretes de cobrança ao recriar os participantes (PULSO-TASK-194)"

### Scenario 4: Edição bloqueada por regra de consistência
Given uma divisão do usuário
When tenta editar uma divisão `QUITADA`
Then a API responde `400` "Não é possível editar uma divisão já quitada"
When envia `valorTotal` sem reenviar `participantes`
Then a API responde `400` "Para alterar o valor total é preciso reenviar a lista de participantes, para recalcular os valores de cada um"
When reenvia `participantes` e algum participante (que não pagou a conta) já está `PAGO`
Then a API responde `400` "Não é possível alterar participantes ou valores: já existe pagamento registrado nesta divisão. Desfaça os pagamentos primeiro ou crie uma nova divisão."
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "excluirDivisao / editarDivisao" › "bloqueia editar divisão quitada", "rejeita alterar valorTotal sem reenviar participantes (evita inconsistência de rateio)", "bloqueia editar participantes/valores quando já existe pagamento manual registrado"

### Scenario 5: Validação de entrada na criação e edição
Given um usuário autenticado
When envia `POST /api/divisoes` com `participantes: []`
Then a API responde `400` "Informe ao menos 1 participante além de você" (Zod; o service repete a regra com "Uma divisão precisa de pelo menos 1 outro participante além de você")
And sem `pagoPor` responde `400` "Informe quem pagou a conta"; com `valorTotal` ≤ 0, "Valor total deve ser maior que zero"
When envia `PATCH /api/divisoes/:id` com corpo vazio
Then a API responde `400` "Informe ao menos um campo para atualizar"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarDivisao" › "rejeita divisão sem outros participantes (RN-081)" (⚠️ parcial: schemas Zod sem teste)

### Scenario 6: Excluir divisão ativa
Given uma divisão `ATIVA` com lembretes de cobrança vinculados
When envia `DELETE /api/divisoes/:id`
Then cada lembrete é removido via `reminderService.removerLembrete` e a divisão é excluída
And a API responde `204`
And para divisão `QUITADA` a API responde `400` "Não é possível excluir uma divisão já quitada. A limpeza é automática após 180 dias"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "excluirDivisao / editarDivisao" › "remove os lembretes de cobrança vinculados antes de excluir a divisão (evita órfãos)", "bloqueia excluir divisão quitada"

### Scenario 7: Divisão de outro usuário (segurança)
Given uma divisão que pertence a outro usuário
When o usuário autenticado chama `PATCH` ou `DELETE /api/divisoes/:id` com esse id
Then a API responde `404` "Divisão não encontrada" (a busca filtra por `usuarioId`)
And as listagens nunca retornam divisões de outros usuários
- **Evidência:** `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Isolamento entre usuários (TST-01)" › "divisões: delete de recurso de outro usuário responde 404 sem efeitos" (PULSO-TASK-226; `PATCH` e listagens sem teste de rota)

### Scenario 8: Requisição sem autenticação (segurança)
Given nenhum cookie/token de acesso válido
When chama qualquer rota de `/api/divisoes`
Then o `authMiddleware` responde `401` (ex.: "Token não fornecido ou inválido.")
- **Evidência:** `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Autenticação das rotas (TST-01)" › "get /api/divisoes/ativas sem token responde 401", "delete /api/divisoes/:id com token inválido responde 401" (PULSO-TASK-226)
