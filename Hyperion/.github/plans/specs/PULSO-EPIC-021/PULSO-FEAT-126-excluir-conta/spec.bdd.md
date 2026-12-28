# Spec BDD — Excluir conta

## Feature: Excluir conta

### Cenário 1: Excluir com senha
Given conta com senha
When ela confirma a senha
Then conta e dados são apagados e ela volta à landing

### Cenário 2: Excluir conta só com Google
Given conta sem senha
When ela digita EXCLUIR
Then a conta é apagada

### Cenário 3: Confirmação errada
Given o modal de exclusão
When a senha ou o texto não conferem
Then nada é apagado

### Cenário 4: Grupo com outros membros
Given ela criou um grupo com mais pessoas
When exclui a conta
Then o grupo continua, com o membro mais antigo como administrador

### Cenário 5: Grupo sem outros membros
Given ela é a única no grupo
When exclui a conta
Then o grupo é apagado
