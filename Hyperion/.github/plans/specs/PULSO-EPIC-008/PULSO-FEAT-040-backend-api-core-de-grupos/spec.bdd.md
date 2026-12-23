# Spec BDD — Backend — API core de grupos

## Feature: Ciclo de vida do grupo, convites e membros

### Scenario 1: Criar grupo torna o criador administrador
Given um usuário autenticado
When ele envia `POST /api/grupos` com `{ "nome": "Viagem em grupo" }`
Then a API responde 201 com o detalhe do grupo
And o grupo tem `codigoConvite` no formato `PULSO-XXXX` (regex `^PULSO-[A-Z0-9]{4}$`)
And o criador aparece em `membros` com `papel: "ADMIN"` e `meuPapel` é `"ADMIN"`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado de `criarGrupo` (só `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` › "normaliza código de convite" cobre o formato do código)

### Scenario 2: Pré-visualizar e entrar com código de convite
Given um grupo com código `PULSO-X7K2`
And um usuário autenticado que não é membro
When ele chama `GET /api/grupos/preview?codigo= pulso-x7k2 `
Then a API responde 200 com `nome`, `quantidadeMembros`, `membrosPreview` (até 5), `criador` e `jaMembro: false`
When ele envia `POST /api/grupos/entrar` com `{ "codigoConvite": "pulso-x7k2" }`
Then a API responde 200 com o detalhe do grupo e ele passa a ser membro com papel `MEMBRO`
And os demais membros recebem notificação `GRUPO_ATIVIDADE` "<nome> entrou no grupo."
And se ele repetir a chamada, recebe o mesmo detalhe sem criar novo vínculo
- **Evidência:** ⚠️ parcial: `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` › "normaliza código de convite" (só a normalização); entrada/preview sem teste

### Scenario 3: Código inválido ou inexistente
Given um usuário autenticado
When ele chama o preview ou o entrar com `PULSO-X7` ou com um código bem formado que não existe
Then a API responde 404 com a mensagem "Código inválido ou grupo não encontrado"
And se o código vier vazio, a validação responde 400 "Código de convite é obrigatório"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Rate limit de convites
Given um usuário autenticado que já fez 20 chamadas somadas a `/grupos/preview` e `/grupos/entrar` no último minuto
When ele faz a 21ª chamada
Then a API responde 429 com a mensagem "Muitas tentativas com código de convite. Aguarde um minuto e tente novamente."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Único admin não pode sair; último membro exclui o grupo
Given um grupo com 2 membros em que o usuário é o único `ADMIN`
When ele chama `POST /api/grupos/:id/sair`
Then a API responde 400 com "Transfira a administração antes de sair ou exclua o grupo"
Given um grupo em que o usuário é o único membro
When ele chama `POST /api/grupos/:id/sair`
Then a API responde 204 e o grupo é excluído
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Gestão de membros pelo admin
Given um grupo com o admin A, o admin B e o membro C
When A chama `PATCH /api/grupos/:id/membros/C` com `{ "papel": "ADMIN" }`
Then a API responde 200 e C passa a ser `ADMIN`; os outros membros recebem "<nome> agora é administrador do grupo."
When A chama `DELETE /api/grupos/:id/membros/B`
Then a API responde 204 e os outros membros recebem "<nome> foi removido do grupo."
And se A tentar remover a si mesmo, a API responde 400 "Use a opção sair do grupo para remover a si mesmo"
And se A for o único admin e tentar se rebaixar para `MEMBRO`, a API responde 400 "O grupo precisa de pelo menos um administrador"
And se o alvo não for membro, a API responde 404 "Membro não encontrado neste grupo"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Upload da imagem do grupo
Given um admin do grupo
When ele envia `POST /api/grupos/:id/imagem` multipart com o campo `imagem` (PNG de 1 MB)
Then a API responde 200 com o detalhe e `urlImagem`/`imagemExibicao` apontando para a imagem salva (Vercel Blob se houver `BLOB_READ_WRITE_TOKEN`, senão `/api/uploads/grupos/<id>-<timestamp>.<ext>`)
And um PDF é recusado com 400 "Formato inválido. Use JPG, PNG ou WEBP."
And um arquivo acima de 2 MB é recusado com 400 "Imagem deve ter no máximo 2 MB"
And sem arquivo a resposta é 400 "Arquivo de imagem é obrigatório"
And rodando na Vercel sem token de Blob a resposta é 503 "Upload de imagem indisponível: configure BLOB_READ_WRITE_TOKEN na Vercel"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoImageStorageService.test.js` › "rejeita formato inválido", "rejeita arquivo acima de 2 MB", "salva localmente fora da Vercel"

### Scenario 8: Permissões — não membro, membro comum e não autenticado
Given um usuário que não participa do grupo
When ele chama `GET /api/grupos/:id` ou qualquer outra rota do grupo, inclusive as de admin (`PATCH`, `DELETE`, `sair`, `codigo/renovar`, `imagem`, `membros`, `viagem`, `metas`)
Then a API responde 404 "Grupo não encontrado", sem revelar que o grupo existe (PULSO-TASK-179)
Given um membro com papel `MEMBRO`
When ele tenta editar, excluir, renovar código, enviar imagem ou gerenciar membros
Then a API responde 403 "Apenas administradores podem realizar esta ação"
Given uma requisição sem token
When ela chama qualquer rota `/api/grupos`
Then a API responde 401 "Token não fornecido ou inválido."
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/grupoService.test.js` › "não membro recebe 404 em todas as rotas (PULSO-TASK-179)", "membro comum segue recebendo 403 nas ações de admin"; `Codigo/Pulso/api/tests/integration/authIsolation.test.js` › "Isolamento entre usuários (TST-01)" › "grupos: get de recurso de outro usuário responde 404 sem efeitos"; "Autenticação das rotas (TST-01)" › "get /api/grupos sem token responde 401", "get /api/grupos/:id com token inválido responde 401" (PULSO-TASK-226)
