# Spec BDD — Backend — API de moedas

## Feature: Cotações, conversão, histórico e favoritas em `/api/moedas`

### Scenario 1: Listar cotações de moedas informadas
Given um usuário autenticado
When envia `GET /api/moedas/cotacoes?codigos=JPY`
Then o provider é chamado só com `['JPY']` (códigos fora do catálogo são descartados)
And a API responde `200` com `{ cotacoes: [{ code: "JPY", name, symbol, bid, pctChange, updatedAt }], atualizadoEm }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` › "moedaService" › "lista cotações quando codigos vem como string da query"

### Scenario 2: Converter BRL para moeda estrangeira
Given cotações BRL e USD disponíveis (USD `bid = 5.6`)
When envia `GET /api/moedas/converter?valor=1000&de=BRL&para=USD`
Then a API responde `200` com `valorConvertido: "178.57"`, `taxa` com 4 casas e `atualizadoEm`
And, quando `de === para`, devolve o mesmo valor com `taxa: "1.0000"` sem chamar o provider
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` › "moedaService" › "converte BRL para USD" (⚠️ Lacuna: par cruzado e `de === para` sem teste)

### Scenario 3: Histórico com resumo e ponto ao vivo
Given pontos históricos de USD e uma cotação ao vivo do dia
When envia `GET /api/moedas/historico?codigo=USD&dias=30`
Then o último ponto do dia é substituído pela cotação ao vivo (ou um ponto de hoje é acrescentado)
And o `resumo` traz `atual` (ex.: `"5.0565"`), `minima`, `maxima` e `variacao` (%) e `atualizadoEm` vem da cotação ao vivo
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` › "moedaService" › "monta histórico com pontos vindos apenas com timestamp"

### Scenario 4: Favoritas padrão na primeira listagem
Given um usuário sem moedas favoritas
When envia `GET /api/moedas/favoritas`
Then são criadas as favoritas padrão (USD, EUR, GBP, ARS)
And a API responde `200` com `{ favoritas: [cotações], atualizadoEm }`
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/moedaService.test.js` › "moedaService" › "garante favoritas padrão quando usuário não tem nenhuma"

### Scenario 5: Adicionar e remover favorita
Given um usuário com menos de 8 favoritas
When envia `POST /api/moedas/favoritas` com `{ codigo: "JPY" }` e depois `DELETE /api/moedas/favoritas/JPY`
Then o `POST` responde `201` e o `DELETE` responde `200`, ambos com a lista de favoritas atualizada
And remover um código que não está nos favoritos não gera erro (`deleteMany`)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Limite, duplicidade e moeda inválida em favoritas
Given um usuário autenticado
When tenta adicionar a 9ª favorita, uma moeda já favoritada ou um código fora do catálogo
Then a API responde, respectivamente, `400` "Limite de 8 moedas favoritas atingido", `409` "Moeda já está nos favoritos" (P2002) e `400` "Moeda inválida para favoritos"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/moedaFavoritaLimite.test.js` › "mantém 409 para moeda já favoritada" (⚠️ parcial: moeda inválida sem teste)

### Scenario 6b: Limite de favoritas sob concorrência (PULSO-TASK-216 / BUG-15d)
Given um usuário com 7 moedas favoritas
When envia duas requisições simultâneas de `POST /moedas/favoritas` com moedas diferentes
Then a contagem e a criação acontecem na mesma transação `Serializable` (conflito P2034 é repetido até 3 vezes)
And só uma requisição é aceita; a outra recebe `400` "Limite de 8 moedas favoritas atingido" e o total fica em 8
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/moedaFavoritaLimite.test.js` › "duas adições simultâneas com 7 favoritas: só uma passa e o total fica em 8", "conta e cria dentro de uma transação Serializable", "repete a transação em conflito de serialização (P2034)", "responde 409 quando o conflito de serialização persiste"

### Scenario 7: Parâmetros inválidos e provider indisponível
Given um usuário autenticado
When envia `historico` com `codigo=BRL`, `converter` com moeda não suportada, `dias` fora de 7–90 ou código com tamanho ≠ 3, ou o provider de cotações falha
Then a API responde `400` "Histórico disponível apenas para moedas estrangeiras" / `400` "Moeda não suportada" / `400` com a mensagem do Zod
And, se o provider falhar, `502` "Não foi possível obter a cotação no momento" (ou "Histórico indisponível no momento" para histórico vazio)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Acesso sem autenticação (segurança)
Given uma requisição sem cookie/token de acesso válido
When chama qualquer rota de `/api/moedas`
Then o `authMiddleware` responde `401` ("Token não fornecido ou inválido.", "Token inválido." ou "Token expirado.")
And as favoritas são sempre filtradas por `req.user.id` (nenhum parâmetro permite ler as de outro usuário)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado das rotas de moedas (o middleware é coberto na PULSO-FEAT-005)
