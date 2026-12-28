# Spec BDD — Configurações

## Feature: Configurações

### Cenário 1: Blocos da tela
Given uma pessoa autenticada
When ela abre /settings
Then vê receitas, preferências e integrações

### Cenário 2: Tema
Given a tela de configurações
When ela escolhe claro, escuro ou do sistema
Then o tema muda na hora

### Cenário 3: Gamificação
Given a gamificação ativa
When ela desliga
Then o sistema pede confirmação antes de desligar

### Cenário 4: Menus
Given qualquer tela autenticada
When ela abre o menu
Then encontra Perfil e Configurações
