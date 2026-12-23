# Tasks — Importação de extratos via dashboard

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-020 | Backend — importação de extratos | `POST /importacoes/analisar` (multer em memória, só PDF, 8 MB) e `/confirmar` (Zod); `importService` com parsers OFX/CSV/XLSX/PDF (local + Gemini), sugestão de categoria por regras/histórico, dedupe por hash e ajuste de saldo em transação Prisma. | API | `Codigo/Pulso/api/src/services/importService.js`, `Codigo/Pulso/api/src/parsers/index.js`, `Codigo/Pulso/api/src/parsers/pdfParser.js`, `Codigo/Pulso/api/src/middlewares/statementImportUploadMiddleware.js`, `Codigo/Pulso/api/src/routes/importRoutes.js`, `Codigo/Pulso/api/src/schemas/importSchemas.js`, `Codigo/Pulso/api/src/utils/importHashUtils.js`, `Codigo/Pulso/api/src/utils/importBeneficioUtils.js` |
| PULSO-TASK-021 | Frontend — modal ImportStatementModal | Modal com passos `pick` → `mapping` → `preview` e `manual` ("Informar saldo"); tipos CONTA/VT/VA/VR só PDF; preview com categorias, seleção, duplicatas e saldo; toast e `onImported()` ao concluir. | Web | `Codigo/Pulso/web/src/components/features/dashboard/ImportStatementModal.jsx`, `Codigo/Pulso/web/src/components/features/dashboard/ImportPreviewStep.jsx`, `Codigo/Pulso/web/src/components/features/dashboard/ImportColumnMappingStep.jsx`, `Codigo/Pulso/web/src/components/features/dashboard/ImportManualBalanceStep.jsx`, `Codigo/Pulso/web/src/services/importService.js`, `Codigo/Pulso/web/src/utils/importStatementTypes.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/api/tests/unit/services/importService.test.js`, `Codigo/Pulso/api/tests/unit/parsers/index.test.js`, `Codigo/Pulso/api/tests/unit/middlewares/statementImportUploadMiddleware.test.js`, `Codigo/Pulso/web/tests/unit/components/importStatementModal.test.jsx` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/api/tests/unit/services/importService.test.js`, `Codigo/Pulso/api/tests/unit/utils/importBeneficioUtils.test.js` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/api/tests/unit/utils/importHashUtils.test.js` | ⚠️ parcial (preview sem teste) |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/importService.test.js` | ✅ coberto (toast/recarga sem teste) |
| Scenario 5 | `Codigo/Pulso/api/tests/unit/parsers/extractPdfText.test.js`, `Codigo/Pulso/api/tests/unit/parsers/pdfParser.test.js` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/api/tests/unit/middlewares/statementImportUploadMiddleware.test.js`, `Codigo/Pulso/api/tests/unit/services/importService.test.js`, `Codigo/Pulso/api/tests/unit/schemas/importSchemas.test.js` | ✅ coberto |
| Scenario 7 | `Codigo/Pulso/api/tests/unit/services/importService.test.js` | ✅ coberto |
| Scenario 8 | `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` | ⚠️ parcial |

## Divergências entre card e código
- ~~**Requisito não atendido (RF-155/156/160):** card, TASK-020 e o doc de requisitos dão OFX/CSV/XLSX como entregues, mas `statementImportUploadMiddleware` aceita só `pdf` e `importStatementTypes.js` também; os parsers OFX/CSV/XLSX (com testes) e o passo de mapeamento CSV ficam inalcançáveis.~~ — Corrigido em PULSO-TASK-217 (`statementImportUploadMiddleware`, `importStatementTypes` e `ImportStatementModal` aceitam PDF, OFX, CSV e XLSX, tornando acessíveis os parsers e o passo de mapeamento de colunas).
- ~~**Segurança:** a chave do Gemini vai na query string (`?key=`) da URL chamada pelo servidor, o que pode expô-la em logs de proxy/observabilidade; preferir o header `x-goog-api-key`.~~ — Corrigido em PULSO-TASK-175 (`pdfParser.js` envia `x-goog-api-key` no header e mascara a chave em mensagens de erro).
- ~~`mapeamento` inválido (JSON malformado) em `/analisar` gera `SyntaxError` não tratado → `500` "Erro interno do servidor" em vez de `400`.~~ — Corrigido em PULSO-TASK-218 (`importSchemas` e `importController` respondem `400` com "Mapeamento de colunas inválido").
- Passos do card: `pick → mapping? → preview → balance? → confirmar`; no código o passo `manual` ("Informar saldo") é um caminho alternativo a partir de `pick`, não após o preview.
- Recarga do dashboard (`onImported`) e toast existem, mas o modal avisa que as transações importadas só aparecem em Transações ampliando o período (o filtro padrão é o mês atual).

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-175 (SEC-09) — Enviar a chave do Gemini por header — ✅ corrigido: chamadas ao Gemini em `pdfParser.js` usam o header `x-goog-api-key` sem querystring e mascaram a chave em erros.
- PULSO-TASK-217 (PRD-01) — Habilitar a importação de OFX, CSV e XLSX (RF-155/156/160) — ✅ corrigido: middleware de upload e modal web aceitam PDF, OFX, CSV e XLSX (incluindo passo de mapeamento de colunas CSV/XLSX).
- PULSO-TASK-218 (BUG-18) — Responder 400 para mapeamento de importação inválido — ✅ corrigido: `analisarImportacaoSchema` e `importController.analisarArquivo` validam `mapeamento` como JSON de objeto e respondem `400` ("Mapeamento de colunas inválido") quando malformado.
