# Spec BDD — Qualidade e limpeza

**Cards:** PULSO-FEAT-267 · PULSO-TASK-341 a 344 · **Protótipo:** todas as telas do redesign

## Fora do escopo

- Testes da API: continuam no Jest
- Outros navegadores além do Chromium

## Feature: Acessibilidade

### Scenario 1: Nenhuma falha séria
Given cada rota do site com dados fixos
When o axe confere em claro e escuro, em 1440 e 390px
Then não há falha séria nem crítica
And a tela não rola de lado

### Scenario 2: Sem mouse
Given uma pessoa que só usa o teclado
When ela pula o menu, troca de tela, abre e fecha uma janela, usa o menu da conta, anda no calendário e entra na conta
Then tudo responde, o foco fica preso na janela aberta e volta para o botão que a abriu

### Scenario 3: Nome da aba
Given várias abas do Pulso abertas
When a pessoa troca de tela
Then o nome da aba diz em qual tela ela está

## Feature: Regressão visual

### Scenario 4: Mudança sem querer
Given uma foto de referência por rota, tema e largura, com relógio e dados fixos
When uma tela muda mais que 0,5% dos pontos
Then o CI barra o PR e guarda a foto com a diferença marcada

## Feature: Velocidade

### Scenario 5: Celular comum
Given 4G comum (9 Mbps, 170 ms) e processador quatro vezes mais fraco
When a pessoa abre a homepage, a tela de entrar ou o painel
Then a primeira tela útil aparece em até 2,5 segundos
And o pacote inicial tem até 250 KB comprimidos

### Scenario 6: Conta já aberta
Given uma sessão marcada neste navegador
When a pessoa abre um endereço da área logada
Then a tela começa a baixar junto com a confirmação da sessão

## Feature: Limpeza

### Scenario 7: Só o que se usa
Given o site publicado
When alguém abre /design-system
Then vê a página de endereço não encontrado
And não há componente, estilo ou import que nenhuma tela usa
