# Spec BDD — Categorias, tags e sugestão automática

## Feature: Taxonomia de transações, sugestão de categoria e regra recurso × categoria

### Scenario 1: Categorias padrão garantidas para o usuário
Given um usuário recém-cadastrado
When o cadastro é concluído ou ele lista suas categorias (`GET /api/categorias`)
Then as categorias padrão são criadas para ele (`createMany` com `skipDuplicates`) com `padrao=true`
And a listagem retorna as padrão e as personalizadas, cada uma com `padrao` e `grupoBeneficio`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/categoryService.test.js` › "lista categorias após garantir categorias padrão", "executa seedCategoriasPadrao"

### Scenario 2: Criar categoria personalizada com preset de benefício
Given um usuário autenticado
When ele cria uma categoria DESPESA `"  Mercado  "` com ícone e cor do catálogo (e opcionalmente `grupoBeneficio`)
Then a categoria é salva com nome aparado, `padrao=false` e `grupoBeneficio` informado (ou `null`; sempre `null` para RECEITA)
And criar outra com o mesmo nome e tipo retorna `409` "Já existe uma categoria com este nome para este tipo"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/categoryService.test.js` › "cria categoria nova com nome sanitizado", "rejeita criação de categoria duplicada"

### Scenario 3: Proteções de categoria padrão e em uso
Given uma categoria padrão do sistema ou uma categoria personalizada usada em transações/orçamentos
When o usuário tenta editá-la ou excluí-la
Then a API responde `400` "Categorias padrão do sistema não podem ser editadas" / "... não podem ser excluídas"
And para categoria em uso responde `400` "Esta categoria está em uso em transações ou orçamentos e não pode ser excluída"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/categoryService.test.js` › "impede atualização de categoria padrão", "rejeita remoção de categoria padrão", "impede remoção de categoria em uso"

### Scenario 4: Tags livres reaproveitadas por nome
Given um usuário que já possui a tag "Investimentos"
When ele cria a tag "investimentos" (`POST /api/tags`)
Then a API devolve a tag existente (busca case-insensitive) em vez de duplicar
And a transação pode receber várias tags (vínculo M:N em `transacoes_tags`)
And `POST /api/tags` sem nome retorna `400` "Nome da tag é obrigatório"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/tagService.test.js` › "cria tag delegando para buscarOuCriar" (⚠️ parcial: reaproveitamento case-insensitive e nome vazio sem teste)

### Scenario 5: Sugestão automática de categoria (RF-141)
Given um usuário com histórico de despesas "Uber para o trabalho" e "Uber para casa" na categoria "cat-transporte"
When ele chama `GET /api/transacoes/sugestao-categoria?tipo=DESPESA&descricao=Uber pro trampo`
Then a API responde `200` com `{ "categoriaId": "cat-transporte" }`
And quando nada atinge o limiar de similaridade 0,35, a descrição tem menos de 3 caracteres ou não há histórico, responde `{ "categoriaId": null }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/categorySuggestionService.test.js` › "sugere a categoria com base no histórico de descrições do usuário", "retorna categoriaId nulo quando não há correspondência"; `Codigo/Pulso/api/tests/unit/utils/categorySuggestionUtils.test.js` › "sugerirCategoriaId"

### Scenario 6: Formulário preenche a categoria sugerida
Given o modal "Nova Transação" aberto em modo criação, tipo RECEITA ou DESPESA e sem categoria escolhida manualmente
When o usuário digita uma descrição com 3 ou mais caracteres e para por 400 ms
Then o front chama a sugestão e, se houver `categoriaId`, seleciona a categoria e exibe "Categoria sugerida automaticamente"
And uma escolha manual de categoria não é sobrescrita; falhas da chamada são ignoradas
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/transactionService.test.js` › "sugere categoria com base em tipo e descrição (RF-141)" (⚠️ parcial: debounce e comportamento do modal sem teste)

### Scenario 7: Bloqueio de VT em categoria de alimentação (RF-025)
Given uma categoria DESPESA "Alimentação" (grupo `ALIMENTACAO` explícito ou inferido pelo nome)
When o usuário cria ou edita uma despesa com `recurso=VT` nessa categoria
Then a API responde `400` "Não é possível usar VT na categoria \"Alimentação\". VT não vale para alimentação."
And VA fora de Alimentação/Compras, VR fora de Alimentação e VT fora de Transporte também retornam `400` com mensagem "A categoria \"…\" não aceita …"
And o formulário web mostra a mesma mensagem no campo recurso e impede o envio
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/recursoCategoriaRules.test.js` › "rejeita VT em Alimentação", "rejeita VA em Shopping sem preset", "rejeita VR fora de Alimentação", "rejeita VT fora de Transporte"; `Codigo/Pulso/web/tests/unit/utils/transactionValidation.test.js` › "valida regras para VT com normalização de acentos"

### Scenario 8: Isolamento por usuário em categorias e tags
Given uma categoria ou tag que pertence a outro usuário
When o usuário tenta editá-la/excluí-la ou usá-la em uma transação
Then a API responde `404` "Categoria não encontrada" / "Tag não encontrada" / "Uma ou mais tags não foram encontradas"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/categoryService.test.js` › "rejeita atualização de categoria inexistente", "rejeita remoção de categoria inexistente" (⚠️ parcial: 404 de tag e uso cruzado em transação sem teste)
