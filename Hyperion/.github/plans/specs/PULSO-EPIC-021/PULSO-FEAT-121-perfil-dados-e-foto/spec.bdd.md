# Spec BDD — Meu Perfil: identidade, dados e foto

## Feature: Meu Perfil: identidade, dados e foto

### Cenário 1: Ver o perfil
Given uma pessoa autenticada
When ela abre /profile
Then vê foto, nome, email, modo de uso, "membro desde" e a forma de acesso
And nenhum hash ou token aparece na resposta

### Cenário 2: Editar nome, telefone e modo
Given o perfil carregado
When ela muda nome, telefone ou modo e salva
Then os dados são gravados
And menu e topo mostram o nome novo sem recarregar

### Cenário 3: Email não é editável
Given o perfil carregado
When uma requisição envia outro email
Then o email permanece o mesmo

### Cenário 4: Trocar a foto
Given uma imagem JPG, PNG ou WEBP de até 2 MB
When ela envia a foto
Then a foto nova substitui a anterior
And o arquivo antigo é apagado

### Cenário 5: Arquivo inválido
Given um arquivo que não é imagem ou passa de 2 MB
When ela tenta enviar
Then o envio é recusado com mensagem clara

### Cenário 6: Gamificação desligada
Given a gamificação está desligada
When ela abre /profile
Then o card "Seu progresso" não aparece
