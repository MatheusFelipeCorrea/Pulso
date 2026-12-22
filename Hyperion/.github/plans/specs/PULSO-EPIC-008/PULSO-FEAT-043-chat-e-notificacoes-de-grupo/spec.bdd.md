# Spec BDD — Chat e notificações de grupo

## Feature: Chat paginado e notificações de atividade do grupo

### Scenario 1: Enviar e listar mensagens
Given um membro autenticado de um grupo
When ele envia `POST /api/grupos/:id/mensagens` com `{ "conteudo": "  Bora fechar o hotel?  " }`
Then a API responde 201 com o detalhe do grupo e a mensagem gravada como "Bora fechar o hotel?"
When qualquer membro chama `GET /api/grupos/:id/mensagens`
Then a API responde 200 com `mensagens` (`id`, `usuarioId`, `nome`, `urlAvatar`, `conteudo`, `criadoEm`) em ordem cronológica, `pagina: 1` e `limite` padrão 20
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Paginação do histórico
Given um grupo com 45 mensagens
When um membro chama `GET /api/grupos/:id/mensagens?pagina=3&limite=20`
Then a API responde com as 5 mensagens mais antigas, `total: 45` e `paginas: 3`
And `limite` acima de 50 é recusado com 400
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Polling e mesclagem no front
Given a página de detalhe do grupo aberta, com mensagens antigas já carregadas por "Carregar mensagens anteriores"
When o polling busca a página 1 a cada ~3 s com a aba visível
Then as mensagens novas são mescladas por `id`, sem duplicar e sem descartar as antigas, ordenadas por `criadoEm`
And com a aba oculta (`document.visibilityState !== 'visible'`) o polling não chama a API
- **Evidência:** ⚠️ Lacuna: `mesclarMensagensChat` (`Codigo/Pulso/web/src/utils/groupDetailUtils.js`) não tem teste

### Scenario 4: Notificações de atividade aos demais membros
Given um grupo com os membros A, B e C
When A entra no grupo, sai, adiciona pretensão, cria meta, remove B ou altera o papel de C
Then B e C (exceto A) recebem notificação `GRUPO_ATIVIDADE`, título "Grupo (atividade)", `linkAcao: "/groups/:id"` e `metadados.grupoId`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Exclusão do grupo notifica membros (RN-120)
Given o admin A de um grupo com B e C
When A exclui o grupo
Then B e C recebem `GRUPO_ATIVIDADE` "O grupo \"<nome>\" foi excluído pelo administrador." com `linkAcao: "/groups"` e `metadados.evento: "GRUPO_EXCLUIDO"`
And mensagens, metas, viagem e membros do grupo são removidos em cascata
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Mensagem vazia ou longa demais
Given um membro do grupo
When ele envia `conteudo` vazio ou só com espaços
Then a API responde 400 "Mensagem não pode estar vazia"
When ele envia mais de 2000 caracteres
Then a API responde 400
And no front o campo tem `maxLength=2000` e o botão de enviar fica desabilitado sem texto
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Não membro não lê nem escreve no chat
Given um usuário que não participa do grupo
When ele chama `GET` ou `POST /api/grupos/:id/mensagens`
Then a API responde 404 "Grupo não encontrado"
And sem token a resposta é 401
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
