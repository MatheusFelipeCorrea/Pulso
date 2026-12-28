# Spec BDD — Modo de uso e receitas fixas

## Feature: Modo de uso e receitas fixas

### Cenário 1: Salvar receitas
Given a tela de configurações
When ela informa valores e dias e salva
Then o calendário passa a usar os novos valores

### Cenário 2: Valor ou dia inválido
Given a tela de configurações
When o valor é negativo ou o dia está fora de 1 a 31
Then nada é salvo

### Cenário 3: Campos por modo
Given modo PJ / Freelancer
When ela abre as receitas
Then VA e VR não aparecem
And os valores já salvos não são apagados

### Cenário 4: Menu por modo
Given modo Pessoa física
When ela navega
Then Vale Transporte não aparece no menu
