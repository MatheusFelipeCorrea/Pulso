# Spec BDD — Imagens do item de compra

## Feature: Resolução automática e upload da imagem do produto

### Scenario 1: Preview por URL direta de imagem
Given um usuário autenticado
When ele faz `POST /api/planejamento-compra/resolver-imagem` com `{ "imagemUrl": "https://loja.com/img/produto.jpg" }`
Then a resposta é 200 com `imagemUrl` igual à URL informada e `fonte` = "url_direta"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Preview pelo og:image do link da loja
Given uma página de produto que publica `og:image` ou `twitter:image`
When o usuário envia `{ "linkProduto": "<url da página>" }` sem `imagemUrl`
Then a resposta é 200 com a URL extraída da meta tag e `fonte` = "link_produto"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Busca na internet pelo nome
Given que nem a URL nem o link retornam imagem
And `buscarNaInternet` não é `false`
When o usuário envia `{ "nome": "iPhone 15" }`
Then a API consulta o resumo da Wikipedia (pt, depois en) e a busca do Wikimedia Commons, descartando arquivos de bandeira/logo/ícone
And responde 200 com a miniatura encontrada e `fonte` = "busca_internet"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Nenhuma imagem encontrada
Given que nenhuma fonte retorna imagem (ou timeout de 9 s por requisição)
When o preview é solicitado
Then a resposta é 200 com `{ "imagemUrl": null, "fonte": null }`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Imagem automática ao criar e editar
Given um item criado sem `imagemUrl` e com `buscarImagemAuto` omitido (default true)
When o item é salvo
Then `imagemUrl` é preenchida pela mesma ordem de resolução, ou fica `null`
And na edição, enviar `imagemUrl: null` remove a imagem; alterar nome, link, imagem ou `buscarImagemAuto` reprocessa a imagem
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Upload de imagem do item
Given um item DESEJADO do usuário
When ele faz `POST /api/planejamento-compra/:id/imagem` multipart com campo `imagem` (PNG de 500 KB)
Then a resposta é 200 com o item e `imagemUrl` do Vercel Blob (`compras/{id}…`) ou, sem token, `{API_PUBLIC_URL}/api/uploads/compras/{id}-{timestamp}.png`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Upload inválido
Given um item DESEJADO do usuário
When ele envia um GIF, um arquivo acima de 2 MB ou nenhum arquivo
Then a resposta é 400 com "Formato inválido. Use JPG, PNG ou WEBP.", "Imagem deve ter no máximo 2 MB" ou "Arquivo de imagem é obrigatório", respectivamente
And em ambiente Vercel sem `BLOB_READ_WRITE_TOKEN` a resposta é 503 com "Upload de imagem indisponível: configure BLOB_READ_WRITE_TOKEN na Vercel"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Segurança — item alheio, item comprado e sem autenticação
Given um item de outro usuário ou um item COMPRADO
When o usuário envia `POST /:id/imagem`
Then a resposta é 404 com "Item não encontrado" (item alheio) ou 400 com "Itens comprados não podem ser alterados"
And sem token JWT, `resolver-imagem` e `/:id/imagem` respondem 401
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
