# Spec BDD — Lançamento por foto do cupom

> Testes em `Codigo/Pulso/api/tests/unit/services/chatbot/{receiptService,chatbotService}.test.js`, `Codigo/Pulso/api/tests/integration/chatbotRoutes.test.js`, `Codigo/Pulso/web/tests/unit/pages/chatbotPage.test.jsx` e `Codigo/Pulso/web/tests/unit/utils/chatbotUtils.test.js`.

## Feature: cupom por foto vira prévia de despesa

### Scenario 1: Foto legível
Given uma foto JPEG de um cupom de R$ 87,90 do "Mercado X" em 23/12
When o usuário envia pelo botão "Enviar foto de cupom"
Then a imagem vai à IA de visão e o chat responde "Li o cupom: Despesa de R$ 87,90 (Mercado X)." com a prévia (`tipo: "lancamentos"`)
And a transação só é gravada ao clicar "Confirmar"
- **Evidência:** `receiptService.test.js` › "envia a imagem à IA e monta a prévia de despesa"; `chatbotPage.test.jsx` › "envia foto de cupom e rejeita formato inválido sem chamar a API"

### Scenario 2: Dados incompletos no cupom
Given um cupom sem data ou sem nome do estabelecimento
When a prévia é montada
Then a data é hoje e a descrição é "Compra"
And uma data de amanhã (diferença de fuso) vira hoje
- **Evidência:** `receiptService.test.js` › "sem data usa hoje e sem nome usa "Compra"", "data de amanhã é ajustada para hoje (fuso)"

### Scenario 3: Foto ilegível ou sem valor
Given uma leitura sem valor, com valor negativo ou absurdo, data inválida, futura distante, muito antiga ou fora do formato
When o cupom é processado
Then responde `422` "Não consegui ler esse cupom. Tente uma foto mais nítida e inteira, ou lance o gasto digitando." sem montar prévia
- **Evidência:** `receiptService.test.js` › "devolve 422 quando %s", "422 quando a prévia não é montada"

### Scenario 4: Tipo, tamanho e arquivo
Given um PDF, um arquivo cujos bytes não são JPEG/PNG/WebP, uma foto acima de 5 MB ou nenhum arquivo
When o cupom é enviado
Then responde `400` ("Formato inválido. Use JPG, PNG ou WEBP.", "A foto deve ter no máximo 5 MB" ou "Envie uma foto do cupom") sem chamar a IA
And na tela o formato inválido é recusado antes de chamar a API
- **Evidência:** `receiptService.test.js` › "reconhece jpeg, png e webp", "rejeita outros formatos e entradas inválidas", "exige arquivo", "limita a 5 MB", "exige formato de imagem real"; `chatbotRoutes.test.js` › "rejeita formato que não é imagem permitida (400)", "rejeita foto acima de 5 MB (400)", "sem arquivo o serviço decide (400 do serviço)"; `chatbotUtils.test.js` › "aceita JPG/PNG/WEBP até 5 MB e recusa o resto"

### Scenario 5: Imagem só em memória
Given uma foto válida
When a rota recebe o upload
Then o serviço recebe o `buffer` em memória (nada em disco ou banco) e a conversa e a mensagem gravadas não levam a imagem ("📷 Enviei a foto de um cupom")
And uma falha na leitura não cria conversa nem mensagens
- **Evidência:** `chatbotRoutes.test.js` › "recebe a imagem em memória e passa o buffer ao serviço"; `chatbotService.test.js` › "lê o cupom, cria a conversa e devolve a prévia", "falha na leitura não cria conversa nem mensagens"

### Scenario 6: Conversa de outro usuário
Given um `conversaId` que não é do usuário
When ele envia o cupom
Then recebe `404` antes de a imagem ser lida
- **Evidência:** `chatbotService.test.js` › "conversa de outro usuário é barrada antes de ler a imagem"

### Scenario 7: Leitura indisponível
Given que a IA de visão não está disponível (`503`)
When o usuário envia a foto
Then recebe `503` com "Leitura de cupom indisponível no momento. Tente de novo em instantes ou digite o gasto."
And outros erros sobem como estão
- **Evidência:** `receiptService.test.js` › "503 vira mensagem amigável", "outros erros sobem como estão"

### Scenario 8: Limite de fotos
Given um usuário que já enviou 5 fotos no mesmo minuto
When envia a 6ª
Then recebe `429` com "Muitas fotos seguidas. Aguarde um minuto e tente novamente."
- **Evidência:** `chatbotRateLimit.js` (`chatbotReceiptRateLimit`, 5 por minuto por usuário) — sem teste automatizado próprio
