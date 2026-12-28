# Spec BDD — Conta Google

## Feature: Conta Google

### Cenário 1: Conectar
Given conta com senha, autenticada
When ela confirma a senha e autoriza no Google
Then a conta passa a aceitar login pelo Google

### Cenário 2: Google já usado
Given o Google pertence a outra conta
When ela tenta conectar
Then o vínculo é recusado

### Cenário 3: Link de outra pessoa
Given uma confirmação gerada para outra conta
When ela abre o link logada
Then nada é vinculado

### Cenário 4: Desconectar
Given conta com senha e Google
When ela confirma a senha e desconecta
Then o Google deixa de entrar e não volta a se vincular sozinho

### Cenário 5: Sem senha não desconecta
Given conta só com Google
When ela tenta desconectar
Then é orientada a definir uma senha primeiro

### Cenário 6: Definir senha
Given conta só com Google
When ela define uma senha válida
Then passa a entrar também com email e senha
And um email de aviso é enviado
