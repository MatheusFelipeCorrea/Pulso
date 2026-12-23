# Spec BDD — Backend — API de orçamentos

## Feature: Ciclo de vida dos limites mensais em `/api/orcamentos`

### Scenario 1: Salvar limites do mês em lote
Given um usuário autenticado com as categorias de despesa `c1` e `c2`
And nenhum orçamento no mês `2026-02`
When envia `POST /api/orcamentos` com `{ mesReferencia: "2026-02-01", limites: [{ categoriaId: "c1", limiteValor: 100 }, { categoriaId: "c2", limiteValor: 200 }] }`
Then cada limite é gravado por upsert (`usuarioId + categoriaId + mesReferencia`) com `rolloverAtivo=false` e `valorRollover=0`
And orçamentos do mês cujas categorias não estão na lista são removidos
And a API responde `200` com `{ mesReferencia: "2026-02-01", orcamentos: [...] }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "budgetService" › "salva orçamentos válidos e remove fora da lista"

### Scenario 2: Listar orçamentos do mês
Given o usuário tem orçamentos em `2026-02`
When envia `GET /api/orcamentos?mes=2026-02`
Then a API responde `200` com a lista mapeada (`id`, `categoriaId`, `categoriaNome`, `limiteValor` numérico, `rolloverAtivo`, `valorRollover`, ...) ordenada pelo nome da categoria
And sem `mes` usa o mês corrente
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "lista orçamentos mapeados"

### Scenario 3: Lista vazia zera o mês
Given o usuário tem orçamentos em `2026-02`
When envia `POST /api/orcamentos` com `{ mesReferencia: "2026-02-01", limites: [] }`
Then todos os orçamentos do mês são removidos
And a API responde `200` com `orcamentos: []`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "salva vazio removendo orçamentos fora da lista"

### Scenario 4: Copiar orçamento para mês vazio
Given o mês de origem `2026-01` tem limites e o destino `2026-02` não tem
When envia `POST /api/orcamentos/copiar` com `{ mesOrigem: "2026-01-01", mesDestino: "2026-02-01" }`
Then os limites são recriados no destino (com rollover quando ativo na origem)
And a API responde `200` com `{ mesDestino, orcamentos, quantidadeCopiada }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "copia orçamento quando origem possui limites e destino está vazio"

### Scenario 5: Cópia com destino ocupado ou origem vazia
Given um pedido de cópia
When o destino já possui orçamentos
Then a API responde `409` "Mês de destino já possui orçamentos. Edite-os ou remova antes de copiar."
And quando a origem não tem orçamentos responde `404` "Nenhum orçamento encontrado no mês de origem"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "rejeita cópia quando destino já possui orçamento", "rejeita cópia quando origem não possui orçamento"

### Scenario 6: Validação de formato e valor
Given um usuário autenticado
When envia `mes` fora de `YYYY-MM`, `mesReferencia` fora de `YYYY-MM-01` ou `limiteValor <= 0`
Then a API responde `400` com a primeira mensagem do Zod ("Formato inválido. Use YYYY-MM", "Formato inválido. Use YYYY-MM-01" ou "Limite deve ser maior que zero")
- **Evidência:** ⚠️ Lacuna: `budgetSchemas` sem teste próprio (só o mecanismo genérico em `Codigo/Pulso/api/tests/unit/middlewares/validateMiddleware.test.js` › "chama next com AppError quando schema falha")

### Scenario 7: Categoria de outro usuário ou de receita (segurança)
Given um lote em que alguma `categoriaId` não é `DESPESA` do usuário autenticado
When envia `POST /api/orcamentos`
Then a API responde `403` "Categoria não pertence ao usuário ou não é de despesa"
And nenhum limite é gravado (a validação ocorre antes dos upserts)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "rejeita salvar quando categoria não pertence ao usuário"

### Scenario 8: Remover orçamento e isolamento por usuário (segurança)
Given um orçamento `o1` do usuário autenticado
When envia `DELETE /api/orcamentos/o1`
Then o orçamento é removido e a API responde `204`
And para id inexistente ou de outro usuário (`findFirst` por `id + usuarioId`) responde `404` "Orçamento não encontrado"
And qualquer rota sem token válido responde `401` (`authMiddleware`)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "remove orçamento existente", "rejeita remover orçamento inexistente"; `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Isolamento entre usuários (TST-01)" › "orçamentos: delete de recurso de outro usuário responde 404 sem efeitos", "orçamentos: o dono consegue excluir o próprio recurso (controle positivo)"; "Autenticação das rotas (TST-01)" › "get /api/orcamentos sem token responde 401" (PULSO-TASK-226)

### Scenario 9: Histórico de migrations sobe um banco vazio (PULSO-TASK-183)
Given um Postgres vazio
When roda `prisma migrate deploy`
Then todas as migrations são aplicadas sem erro, inclusive a criação da tabela `orcamentos`
And `prisma migrate diff --from-url <banco> --to-schema-datamodel prisma/schema.prisma --exit-code` não aponta diferenças
And em bancos que já têm as tabelas (dev/produção) as migrations novas são idempotentes e não alteram dados
- **Evidência:** job de CI "Prisma · schema + migrations" (`.github/workflows/ci.yml`), agora bloqueante, executa o deploy num Postgres 16 vazio e a checagem de drift

### Scenario 10: Salvar o mês é tudo ou nada (BUG-15b)
Given o usuário envia limites para as categorias `c1` e `c2`
When o upsert de `c2` falha depois de `c1` ter sido gravado
Then a operação inteira roda em um único `prisma.$transaction` e é desfeita
And a remoção das categorias fora da lista não é executada
And a API devolve o erro sem deixar o mês salvo pela metade
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` › "grava upserts e remoção na mesma transação e propaga falha no meio (BUG-15b)"; `Codigo/Pulso/api/tests/unit/repositories/budgetRepository.test.js`

### Scenario 10b: Copiar para outro mês é tudo ou nada (PULSO-TASK-236)
Given o mês de origem `2026-01` tem limites para `c1` e `c2` e o destino `2026-02` está vazio
When o usuário envia `POST /api/orcamentos/copiar` e o upsert de `c2` falha depois de `c1` ter sido gravado
Then todos os upserts do destino rodam em um único `prisma.$transaction` e são desfeitos
And a API devolve o erro sem deixar o mês de destino copiado pela metade
- **Evidência:** `Codigo/Pulso/api/tests/unit/repositories/budgetRepository.test.js` › "budgetRepository.copiarParaMes em transação (PULSO-TASK-236)"

### Scenario 11: Mês corrente e gasto do mês no fuso do app (BUG-21, PULSO-TASK-235)
Given o servidor roda em UTC e agora são 23:30 de 31/03/2026 em SP (01/04 02:30 UTC)
When o usuário consulta `GET /api/orcamentos` ou `GET /api/orcamentos/status` sem `mes`, ou o job de alertas roda
Then o mês corrente é março (`mesAtualString` no fuso America/Sao_Paulo)
And o gasto por categoria soma as despesas de 01/03 00:00 a 31/03 23:59:59.999 em SP
And o `mesReferencia` gravado dos orçamentos continua no mesmo formato (dia 1 do mês, sem mudança nos dados)
And o alerta disparado após criar uma transação compara o mês da transação e o mês corrente no mesmo fuso
- **Evidência:** `Codigo/Pulso/api/tests/unit/repositories/budgetRepository.test.js` › "calcularGastosPorCategoria usa os limites de março em America/Sao_Paulo com servidor em UTC"; `Codigo/Pulso/api/tests/unit/utils/monthUtils.test.js` › "fuso do app com servidor em UTC (PULSO-TASK-235, BUG-21)"