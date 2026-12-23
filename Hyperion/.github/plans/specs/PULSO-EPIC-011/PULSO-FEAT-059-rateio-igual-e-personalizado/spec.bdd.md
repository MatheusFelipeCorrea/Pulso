# Spec BDD — Rateio igual e personalizado

## Feature: Cálculo determinístico das partes de cada participante

### Scenario 1: Rateio igual com valor exato
Given uma divisão `IGUAL` de R$ 120,00 com o participante "joão" e o organizador
When a divisão é criada
Then "João" e "Você" ficam com R$ 60,00 cada
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarDivisao" › "divide igualmente entre participantes + organizador (RN-082), organizador paga"; `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js` › "splitEqual" › "divide um valor exato igualmente"

### Scenario 2: Rateio igual com resto de centavos
Given um total de R$ 100,00 dividido entre 3 pessoas
When `splitEqual(100, 3)` é aplicado
Then as partes são `[33.34, 33.33, 33.33]` — o centavo extra vai para os primeiros índices
And a ordem é: outros participantes na ordem informada e "Você" por último (o organizador só recebe centavo extra se o resto alcançar a última posição)
And a soma das partes em centavos é sempre igual ao total (ex.: R$ 99,97 entre 7)
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js` › "splitEqual" › "distribui o resto de forma determinística (primeiros participantes recebem o centavo extra)", "a soma das partes sempre bate com o valor total (sem perda de centavos)"

### Scenario 3: Rateio personalizado válido
Given uma divisão `PERSONALIZADA` de R$ 100,00
When "João" recebe `valor: 60` e `valorOrganizador: 40`
Then a divisão é criada com `tipo: "PERSONALIZADA"`
And a comparação é feita em centavos inteiros (ex.: 0,1 + 0,2 = 0,3 é aceito)
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarDivisao" › "aceita divisão personalizada quando a soma bate com o total"; `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js` › "validarSomaPersonalizada" › "aceita quando a soma bate exatamente com o total", "não é enganado por erros de ponto flutuante (0.1 + 0.2)"

### Scenario 4: Soma personalizada diferente do total
Given uma divisão `PERSONALIZADA` de R$ 100,00
When os valores informados somam R$ 90,00 (50 + 40)
Then a API responde `400` "A soma dos valores personalizados deve ser igual ao valor total"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarDivisao" › "valida a soma da divisão personalizada (RN-083)"; `Codigo/Pulso/api/tests/unit/utils/expenseSplitUtils.test.js` › "validarSomaPersonalizada" › "rejeita quando a soma não bate com o total"

### Scenario 5: Valor ausente ou não positivo na personalizada
Given uma divisão `PERSONALIZADA`
When falta `valorOrganizador`
Then o Zod responde `400` "Informe o valor da sua própria parte"
When falta o `valor` de algum participante
Then o Zod responde `400` "Informe o valor de cada participante na divisão personalizada"
And valores ≤ 0 também são barrados (pelo `positive()` do Zod e, no service, por "Todo participante precisa de um valor maior que zero")
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Nomes duplicados ou reservados
Given uma nova divisão
When os participantes incluem "João" e "joão", ou um participante chamado "você"
Then a API responde `400` "Os nomes dos participantes devem ser únicos e diferentes de \"Você\""
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarDivisao" › "rejeita nomes de participantes duplicados", "rejeita participante chamado \"Você\" (nome reservado do organizador)"

### Scenario 7: Resolução de quem pagou a conta
Given participantes "joão", "maria" e "pedro"
When `pagoPor: "Pedro"` (comparação case-insensitive após formatação do nome) ou `pagoPor: "VOCE"`
Then só o participante correspondente nasce com `pagouAConta: true`, `status: "PAGO"` e `dataPagamento` preenchida; os demais ficam `PENDENTE`
And se `pagoPor` não corresponder a ninguém a API responde `400` "Quem pagou a conta precisa ser um dos participantes (ou \"Você\")"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/expenseSplitService.test.js` › "criarDivisao" › "marca o participante correto como pagador quando não foi o organizador", "rejeita quando \"pagoPor\" não corresponde a nenhum participante"
