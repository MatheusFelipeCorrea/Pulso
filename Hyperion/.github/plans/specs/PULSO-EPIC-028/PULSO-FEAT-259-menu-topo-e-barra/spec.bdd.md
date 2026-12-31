# Spec BDD — Menu, topo e barra do celular

**Cards:** PULSO-FEAT-259 · PULSO-TASK-315 a 317 · **Protótipo:** `telas/Pulso.dc.html`, `telas/Celular.dc.html`, `telas/CelMenu.dc.html`

## Fora do escopo

- "Buscar tudo" (a busca do menu procura telas)
- Telas de módulos que ainda não existem: entram no menu quando ficarem prontas

## Feature: Moldura do sistema

### Scenario 1: Menu por assunto
Given uma pessoa logada no computador
When o menu aparece
Then tem Início, Transações e Calendário soltos, e os grupos Meu dinheiro, Meus planos e Com outras pessoas
And o grupo da tela atual já vem aberto, inclusive dentro de um detalhe como /trips/123

### Scenario 2: Recolher o menu
Given o menu aberto
When a pessoa recolhe
Then ficam só os ícones, no centro, com o nome na dica
And a escolha vale na próxima visita

### Scenario 3: Módulo que a pessoa não usa
Given uma pessoa sem Vale Transporte
When ela abre o menu
Then o Vale Transporte não aparece

### Scenario 4: Só com o teclado
Given o menu, a conta ou o menu do celular
When a pessoa usa Tab, setas e Esc
Then passa por tudo que está à vista, pula o que está fechado e o foco volta para quem abriu
And existe um atalho para pular direto para o conteúdo

### Scenario 5: Topo
Given qualquer tela logada
When a pessoa usa o topo
Then vê a data, esconde ou mostra valores, abre os avisos, troca o tema e abre a conta
And o contador de avisos muda em tempo real

### Scenario 6: Barra do celular
Given uma tela com menos de 1024px
When a pessoa usa o Pulso
Then a barra de baixo tem Início, Transações, Pulsinho, Relatórios e Menu
And nada fica escondido atrás dela e a área segura do aparelho é respeitada
And o Menu abre os mesmos grupos do computador

### Scenario 7: Pulsinho em toda tela
Given qualquer tela logada, menos a própria conversa
When a pessoa toca no Pulsinho
Then a conversa abre por cima da tela
And no computador dá para esconder o botão e trazer de volta

### Scenario 8: Tela sob demanda
Given uma pessoa na homepage
When a página carrega
Then o código da área logada não é baixado
And se uma versão nova entrou no ar com o Pulso aberto, a página recarrega uma vez em vez de quebrar

### Scenario 9: Página que não existe
Given um endereço errado
When a pessoa abre
Then vê a página "Essa página não existe", com um botão para voltar
