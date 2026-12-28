# Spec BDD — Segurança: senha e sessões

## Feature: Segurança: senha e sessões

### Cenário 1: Trocar a senha
Given conta com senha
When ela informa a senha atual e uma nova válida
Then a senha muda e a data é registrada
And as outras sessões caem, a atual continua e um email de aviso é enviado

### Cenário 2: Senha atual errada
Given conta com senha
When a senha atual não confere
Then nada muda e a mensagem explica

### Cenário 3: Nova senha fraca ou repetida
Given conta com senha
When a nova senha não atende a regra ou é igual à atual
Then a troca é recusada

### Cenário 4: Listar sessões
Given há sessões em mais de um aparelho
When ela abre "Sessões ativas"
Then a atual aparece destacada e o IP aparece mascarado

### Cenário 5: Encerrar uma sessão
Given há outra sessão ativa
When ela encerra essa sessão
Then o outro aparelho não consegue renovar o acesso
And a sessão atual continua válida, mesmo que o outro aparelho tente renovar

### Cenário 6: Sessão de outra pessoa
Given o identificador de uma sessão alheia
When ela tenta encerrar
Then recebe "não encontrada"
