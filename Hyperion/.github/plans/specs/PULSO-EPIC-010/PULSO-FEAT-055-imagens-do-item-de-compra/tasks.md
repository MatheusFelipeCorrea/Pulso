# Tasks — Imagens do item de compra

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-112 | Backend — imagem do item (resolve e upload) | `resolvePurchaseItemImage` (URL direta, og/twitter:image, Wikipedia/Commons, timeout 9 s), storage Vercel Blob ou disco local, middleware multer (campo `imagem`, 2 MB), rotas `resolver-imagem` e `/:id/imagem`, integração com criar/editar via `obterImagemUrl` e migration da coluna `imagem_url`. | API / Banco | `Codigo/Pulso/api/src/services/purchaseItemImageService.js`, `Codigo/Pulso/api/src/services/purchaseItemImageStorageService.js`, `Codigo/Pulso/api/src/middlewares/purchaseItemImageUploadMiddleware.js`, `Codigo/Pulso/api/src/routes/purchasePlanningRoutes.js`, `Codigo/Pulso/api/src/app.js`, `Codigo/Pulso/api/prisma/migrations/20260620160000_item_compra_imagem/migration.sql` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/purchaseItemImageService.test.js` | ✅ coberto |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/services/purchaseItemImageStorageService.test.js` | ✅ coberto (storage) |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/purchaseItemImageStorageService.test.js` | ✅ coberto (503 sem storage persistente) |
| Scenario 8 | — | ⚠️ lacuna |
| Scenario 9 | `Codigo/Pulso/api/tests/unit/services/purchaseItemImageService.test.js` | ✅ coberto |

## Divergências entre card e código
- ~~**Segurança (SSRF):** `resolver-imagem` e o auto-resolve no criar/editar fazem `fetch` server-side de qualquer URL http/https informada pelo usuário, sem bloquear hosts internos/privados.~~ — Corrigido em PULSO-TASK-174 (validação de esquema `http/https`, resolução DNS com bloqueio de loopback/privados/link-local/metadata/CGNAT, redirecionamentos manuais revalidados a cada salto e limite de tamanho/tempo).
- ~~O storage local (`uploads/compras`) é efêmero em hospedagens como Render/Vercel; só o Vercel Blob persiste.~~ — Corrigido em PULSO-TASK-209 (`purchaseItemImageStorageService` exige `BLOB_READ_WRITE_TOKEN` também em `RENDER`/`RENDER_SERVICE_ID` e `NODE_ENV=production`, recusando com `503` caso ausente; `render.yaml` já declara `BLOB_READ_WRITE_TOKEN` em `pulso-api-prod` e `pulso-api-dev`).
- No upload, o multer processa o arquivo antes da verificação de dono do item (o 404 vem depois do parse).
- A ordem real tem uma etapa a mais que o card: se `imagemUrl` não for imagem direta, a API tenta o og:image dessa própria página (`fonte` = "pagina_imagem") antes do `linkProduto`.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-174 (SEC-03) — Bloquear SSRF na busca de imagem do item de compra — ✅ corrigido: `purchaseItemImageService` valida esquema `http/https`, resolve DNS bloqueando IPs privados/loopback/link-local/metadata, segue redirects manualmente revalidando cada salto (máx. 4) e limita tempo e tamanho das respostas.
- PULSO-TASK-209 (BUG-25) — Garantir armazenamento persistente das imagens de compra — ✅ corrigido: `purchaseItemImageStorageService` usa `@vercel/blob` com `BLOB_READ_WRITE_TOKEN` e bloqueia fallback em disco efêmero no Render (`pulso-api-prod` e `pulso-api-dev`) e em `NODE_ENV=production` respondendo `503` com mensagem clara.
