# Spec BDD — Roteador de IA

> Testes em `Codigo/Pulso/api/tests/unit/services/ai/aiProviderRouter.test.js`.

## Feature: aiProviderRouter

### Scenario 1: Sem nenhuma chave configurada
Given `GEMINI_API_KEYS` e `OPENROUTER_API_KEY` vazios
When `gerar` é chamado
Then responde `503` "Assistente de IA indisponível: configure GEMINI_API_KEYS ou OPENROUTER_API_KEY no servidor" sem chamar a rede
- **Evidência:** `aiProviderRouter.test.js` › "sem nenhuma chave responde 503 com mensagem clara e não chama a rede"

### Scenario 2: Chamada ao Gemini
Given uma chave no pool
When `gerar` é chamado com instrução de sistema e `json: true`
Then o Gemini recebe a chave no header, a instrução de sistema e o pedido de resposta JSON, e o retorno traz `texto`, `dados`, `provedor` e `modelo`
And no modo texto não exige JSON nem manda `response_format`
- **Evidência:** `aiProviderRouter.test.js` › "usa o Gemini com a chave no header, instrução de sistema e JSON", "modo texto não exige JSON nem manda response_format"

### Scenario 3: Rodízio do pool
Given duas ou mais chaves em `GEMINI_API_KEYS`
When chamadas seguidas são feitas
Then cada chamada começa por uma chave diferente
- **Evidência:** `aiProviderRouter.test.js` › "faz rodízio entre as chaves do pool a cada chamada"

### Scenario 4: Chave com 429 ou inválida descansa
Given uma chave que responde `429` (ou `403`, ou `400` com `API_KEY_INVALID`)
When a chamada é feita
Then a próxima chave é tentada e a que falhou fica fora das chamadas seguintes (60 s para `429`, 10 min para chave inválida)
- **Evidência:** `aiProviderRouter.test.js` › "429 numa chave passa para a próxima e deixa a primeira descansando", "chave inválida (403) fica fora das próximas chamadas", "chave inválida com 400 API_KEY_INVALID também descansa"

### Scenario 5: Fallback para o OpenRouter
Given todas as chaves Gemini falhando por `5xx`, timeout ou `403`, ou devolvendo resposta vazia ou sem JSON
When a chamada é feita
Then o OpenRouter responde e o timeout aborta a tentativa pelo `AbortController`
And timeout no Gemini pula as demais chaves do pool; o orçamento total de tempo é o de duas tentativas cheias
- **Evidência:** `aiProviderRouter.test.js` › "todas as chaves Gemini falhando (5xx, timeout, 403) caem no OpenRouter", "resposta vazia ou sem JSON conta como falha e tenta o próximo provedor", "timeout aborta a chamada pelo AbortController", "timeout na primeira chave vai direto ao OpenRouter"

### Scenario 6: Tudo falhando sem vazar segredos
Given todos os provedores falhando
When a chamada é feita
Then responde `503` "IA temporariamente indisponível. Tente novamente em alguns minutos." e nenhuma chave aparece na mensagem nem no log
- **Evidência:** `aiProviderRouter.test.js` › "tudo falhando devolve 503 sem vazar nenhuma chave"

### Scenario 7: Leitura de imagem só pelo Gemini
Given uma chamada com `imagem`
When ela é roteada
Then o Gemini recebe `inlineData` e o OpenRouter nunca é usado; com todas as chaves Gemini falhando ou sem chave Gemini responde `503`
- **Evidência:** `aiProviderRouter.test.js` › "com imagem envia inlineData ao Gemini e nunca usa o OpenRouter", "com imagem e todas as chaves Gemini falhando…", "com imagem e sem chave Gemini responde 503…"

### Scenario 8: Estatísticas de uso
Given chamadas já feitas
When as estatísticas internas são lidas
Then trazem só `configurado`, quantidade de chaves, se há OpenRouter e contagens de sucesso/falha por provedor, nunca as chaves
And `GET /api/health` informa só se a IA está configurada
- **Evidência:** `aiProviderRouter.test.js` › "estatísticas expõem só contagens, nunca as chaves"; `health.test.js` › "informa só se a IA está configurada, sem contagens de uso"

### Scenario 9: Extração do JSON da resposta
Given o texto devolvido pelo modelo
When o JSON é extraído
Then um objeto válido é devolvido e texto vazio, sem JSON, quebrado, array (mesmo contendo um objeto) ou `null` resultam em `null`
- **Evidência:** `aiProviderRouter.test.js` › "extrairJson" (incl. "devolve null para %j")
