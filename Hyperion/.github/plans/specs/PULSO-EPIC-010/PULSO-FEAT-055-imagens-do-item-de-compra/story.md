# Imagens do item de compra

- **Card:** PULSO-FEAT-055 · **Épico:** PULSO-EPIC-010 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** nenhum RF/RN citado no card (objetivo "Imagem do item" do PULSO-EPIC-010)

## User Story
Como usuário do Pulso, quero que o item desejado ganhe uma imagem automaticamente (pela URL, pelo link da loja ou pelo nome) ou que eu possa enviar uma foto, para reconhecer meus itens visualmente.

## Critérios de Aceite (alto nível)
- [x] `POST /api/planejamento-compra/resolver-imagem` retorna `{ imagemUrl, fonte }` como preview
- [x] Ordem de resolução: URL direta de imagem → og:image/twitter:image da página → og:image do `linkProduto` → Wikipedia (pt, en) / Wikimedia Commons pelo nome
- [x] `buscarImagemAuto` (default true) no criar/editar resolve a imagem automaticamente
- [x] `POST /api/planejamento-compra/:id/imagem` aceita multipart (campo `imagem`, JPG/PNG/WEBP, até 2 MB) e atualiza `imagemUrl`
- [x] Storage em Vercel Blob quando há token; senão disco local servido em `/api/uploads/compras`
- [x] Migration `20260620160000_item_compra_imagem`

## Fora de Escopo
- Redimensionamento ou compressão de imagens
- Remoção de arquivos antigos do storage ao trocar a imagem
