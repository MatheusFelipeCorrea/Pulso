# Spec BDD — Com outras pessoas

**Cards:** PULSO-FEAT-265 · PULSO-TASK-334 a 336 · **Protótipo:** `telas/Dividir.dc.html`, `telas/Dividas.dc.html`, `telas/Grupos.dc.html`, `telas/GpDin.dc.html`, `telas/GpVia.dc.html`, `telas/GpPs.dc.html`

## Fora do escopo

- Pix, comprovante, aprovação de entrada, combinados, cutucar, ritmo do grupo e "o que rolou": precisam de dados que ainda não existem
- Mudança de dados ou de rotas da API

## Feature: Dividir despesas

### Scenario 1: Quem deve pra quem
Given divisões em aberto
When a pessoa abre Dividir despesas
Then vê quem deve pra ela e pra quem ela deve
And o que é só entre os outros não entra na conta dela

### Scenario 2: Rachar
Given a janela de divisão
When a pessoa põe nomes e valor
Then vê na hora quanto dá pra cada um
And nome repetido não entra, e nome digitado e esquecido entra antes de salvar

### Scenario 3: Valores diferentes
Given a divisão com um valor por pessoa
When a soma não bate com o total
Then a tela diz quanto falta ou passou e não salva

### Scenario 4: Cobrar
Given pessoas que ainda não pagaram
When a pessoa cria o lembrete
Then escolhe quem, quando e se repete
And a própria parte dela nunca é cobrada

## Feature: Dívidas

### Scenario 5: Os dois lados
Given dívidas a receber e a pagar
When a tela abre
Then vê os dois totais, o que sobra acertando tudo e os prazos dos próximos dias

### Scenario 6: Pagamento parcial
Given uma dívida em aberto
When a pessoa anota um pagamento
Then vê quanto vai faltar antes de confirmar
And um valor maior que o que falta não passa

### Scenario 7: Quitar e reabrir
Given uma dívida quitada de uma vez
When a pessoa toca em "Reabrir" e confirma
Then ela volta a ficar em aberto
And a que foi paga aos poucos volta tirando um pagamento

## Feature: Grupos

### Scenario 8: Página do grupo
Given um grupo da pessoa
When ela abre o grupo
Then escolhe entre Dinheiro, Viagem, Pessoas e Conversa
And mensagem que chega com outra parte aberta aparece contada em Conversa

### Scenario 9: Dinheiro
Given uma meta do grupo
When a pessoa abre Dinheiro
Then vê o pote de cada um perto da parte dele, dividindo igual
And pode colocar dinheiro na meta

### Scenario 10: Viagem do grupo
Given uma viagem com gastos de cada pessoa
When a pessoa abre Viagem
Then vê o total, quem colocou o quê e quanto dá pra cada
And só edita o que ela mesma colocou

### Scenario 11: Quem cuida
Given um grupo com quem cuida e quem participa
When quem só participa abre o grupo
Then não vê editar, excluir, trocar foto, papéis nem criar meta

### Scenario 12: Conversa
Given a conversa aberta
When uma mensagem falha ao enviar
Then o texto continua no campo
And as mensagens antigas já abertas não somem ao enviar uma nova
