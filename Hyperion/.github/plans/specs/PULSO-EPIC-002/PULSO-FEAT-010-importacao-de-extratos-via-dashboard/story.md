# Importação de extratos via dashboard

- **Card:** PULSO-FEAT-010 · **Épico:** PULSO-EPIC-002 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-155 · RF-156 · RF-157 · RF-158 · RF-160

## User Story
Como usuário autenticado, quero importar o extrato da minha conta ou dos benefícios VA/VR/VT pelo dashboard, revisando as transações antes de gravar, para registrar movimentações sem digitar uma a uma.

## Critérios de Aceite (alto nível)
- [x] Escolha do tipo (CONTA, VT, VA, VR) e upload para `POST /api/importacoes/analisar`, que devolve linhas, resumo e duplicatas (ou `precisaMapeamento`).
- [x] Preview editável: categoria por linha, incluir/excluir, duplicatas sinalizadas e bloqueadas, totais e saldo do extrato.
- [x] Dedupe por hash SHA-256 de data + valor absoluto + descrição normalizada, verificado na análise e de novo na confirmação.
- [x] `POST /api/importacoes/confirmar` grava as linhas em uma transação Prisma e cria um "ajuste de saldo" quando o saldo informado diverge.
- [x] PDF lido por parsers locais com fallback para Gemini (`GEMINI_API_KEY_PDF` / `GEMINI_PDF_MODEL`).
- [x] Opção "Informar saldo" (sem arquivo) e, ao concluir, toast de sucesso + recarga do dashboard.
- [ ] Importar OFX, CSV e XLSX: os parsers existem, mas o upload aceita **apenas PDF** (middleware e web).
- [ ] Mapeamento manual de colunas CSV (RF-160): o step existe no web, mas é inalcançável porque CSV é recusado no upload.

## Fora de Escopo
- RF-159 (aprendizado com ajustes do usuário na categorização).
- Quick-add via chatbot (PULSO-FEAT-011, em Backlog).
