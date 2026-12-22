# Spec BDD — Pretensões e observações de viagem

## Feature: CRUD aninhado de pretensões e observações por viagem

### Scenario 1: Adicionar pretensão e recalcular o total
Given uma viagem do usuário com pretensões que somam R$ 1.000,00
When envia `POST /api/viagens/:id/despesas` com `{ categoria: "HOSPEDAGEM", descricao: "Hotel", valorEstimado: 500 }`
Then a API responde `201` com a viagem atualizada
And `totalBrl` passa a `"1500.00"` (soma de todas as pretensões, RN-069) e `quantidadeDespesas` aumenta em 1
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Editar e remover pretensão (RF-041)
Given uma pretensão existente da viagem
When envia `PATCH /api/viagens/:id/despesas/:despesaId` com ao menos um campo, ou `DELETE` na mesma rota
Then a API responde `200` com a viagem atualizada e o total recalculado
And `descricao` vazia é gravada como `null`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Validação de pretensão
Given uma viagem do usuário
When envia categoria fora das 10 da RN-074, `valorEstimado <= 0` ou `PATCH` com corpo vazio
Then a API responde `400` (mensagem do Zod no schema; no service, "Categoria de despesa inválida" / "Informe um valor estimado maior que zero")
And `PATCH` vazio responde `400` "Informe ao menos um campo para atualizar"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Observação com checklist
Given uma viagem do usuário
When envia `POST /api/viagens/:id/observacoes` com `{ titulo: "Documentos", checklist: [{ texto: "Passaporte" }, { texto: "  " }] }`
Then itens sem texto são descartados e cada item recebe `id` (UUID) e `concluido: false`
And a observação é gravada com `tipo: "CHECKLIST"` e a API responde `201` com a viagem atualizada
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Observação com link e edição com reinferência de tipo
Given uma observação existente
When envia `linkUrl` válido (sem checklist), ou edita só o checklist de uma observação que já tem link
Then o tipo é recalculado sobre o estado mesclado: só link → `LINK`; checklist + link → `GERAL`; nenhum → `GERAL`
And o `tipo` enviado pelo cliente é ignorado
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Validação de observação
Given uma viagem do usuário
When envia título vazio, `linkUrl` que não é URL, conteúdo acima de 1000 caracteres ou checklist com mais de 50 itens
Then a API responde `400` (Zod; no service, "Informe o título da observação" / "Informe uma URL válida para o link")
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6b: Link da observação restrito a http(s) (PULSO-TASK-176 / SEC-13)
Given uma viagem do usuário
When cria ou edita uma observação com `linkUrl` de outro esquema (`javascript:`, `data:`, `vbscript:`, `ftp:`)
Then o schema Zod e o service respondem `400` e nada é gravado; `http://`, `https://`, `""` e `null` continuam aceitos
And no web o formulário recusa o link ("Informe uma URL válida começando com http:// ou https://.") e observações antigas gravadas com outro esquema não viram `<a href>`
- **Evidência:** `Codigo/Pulso/api/tests/unit/schemas/viagemObservacaoLink.test.js` (schemas de criação/edição e `viagemService`); `Codigo/Pulso/web/tests/unit/utils/safeExternalUrl.test.jsx` (utilitário e render da seção de observações)

### Scenario 7: Itens de outra viagem ou de outro usuário (segurança)
Given uma pretensão/observação que pertence a outra viagem ou a viagem de outro usuário
When tenta editar ou excluir pela rota da viagem do usuário
Then a viagem é buscada por `{ id, usuarioId }` e o item por `{ id, viagemId, viagem: { usuarioId } }`
And a API responde `404` "Viagem não encontrada", "Pretensão não encontrada" ou "Observação não encontrada"; sem token responde `401`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
