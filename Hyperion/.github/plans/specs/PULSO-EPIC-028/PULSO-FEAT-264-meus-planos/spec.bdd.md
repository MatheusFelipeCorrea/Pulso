# Spec BDD — Meus planos

**Cards:** PULSO-FEAT-264 · PULSO-TASK-331 a 333 · **Protótipo:** `telas/Metas.dc.html`, `telas/Guardar.dc.html`, `telas/NovaMeta.dc.html`, `telas/Compras.dc.html`, `telas/Viagens.dc.html`, `telas/VgResumo.dc.html`

## Fora do escopo

- Distribuir entre metas, tirar, passar e usar dinheiro, guardar o troco e comemorar no caminho: precisam de dados que ainda não existem
- Lista de presentes, vender algo, mala, moeda comprada e aviso de queda: idem
- Mudança de dados ou de rotas da API

## Feature: Metas

### Scenario 1: Quanto e quando
Given metas ativas com prazo
When a pessoa abre Metas
Then vê o total guardado, quanto guardar por mês e uma linha do tempo com as mais próximas
And meta pausada, realizada ou vencida não entra na linha

### Scenario 2: Guardar
Given uma meta ativa
When a pessoa toca em "Guardar" e escolhe um valor
Then vê quanto vai faltar antes de confirmar
And um valor maior que o que falta não passa

### Scenario 3: Corrigir o que guardou
Given uma meta com valores guardados
When a pessoa abre a meta e tira um deles
Then o total muda e uma meta realizada volta a valer

### Scenario 4: Meta nova
Given a janela de meta
When a pessoa toca numa ideia pronta
Then nome, valor e prazo são preenchidos e continuam editáveis
And a reserva de emergência é calculada pelos gastos dela

## Feature: Planejar compra

### Scenario 5: Fila
Given desejos e uma sobra por mês
When a tela abre
Then cada desejo aparece no mês em que cabe, um depois do outro, contando o que a meta já tem
And sem sobra a tela explica em vez de prometer uma data

### Scenario 6: Parcelar
Given um desejo com parcelas simuladas
When a parcela é maior que a sobra do mês
Then ela nunca aparece como boa

### Scenario 7: Comprei
Given um desejo da lista
When a pessoa toca em "Comprei!"
Then escolhe se vira despesa e só depois confirma

### Scenario 8: Meta do desejo
Given um desejo
When a pessoa liga, cria ou solta uma meta
Then o cartão mostra quanto já juntou

## Feature: Viagens

### Scenario 9: Cartões
Given viagens salvas
When a tela abre
Then as próximas aparecem com a paisagem do destino e quantos dias faltam
And as que passaram ficam em "Já fui"

### Scenario 10: Casa de câmbio
Given duas moedas
When a pessoa digita um valor, troca a moeda ou inverte
Then vê a conversão na hora e se o preço está perto do menor ou do maior do período
And sem cotação a tela avisa e nunca mostra zero

### Scenario 11: Uma viagem
Given uma viagem
When a pessoa abre
Then vê total na moeda de lá e em reais, gastos, meta, anotações e preço para chegar
And gasto em outra moeda sem cotação não entra como total completo
