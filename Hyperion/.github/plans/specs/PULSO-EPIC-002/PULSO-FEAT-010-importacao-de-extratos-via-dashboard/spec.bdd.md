# Spec BDD — Importação de extratos via dashboard

## Feature: Upload, preview e confirmação de extratos

### Scenario 1: Análise de extrato (PDF, OFX, CSV e XLSX) e mapeamento de colunas CSV
Given um usuário autenticado no dashboard
When clica em "Importar extrato", escolhe "Extrato da conta" › "Importar arquivo" e envia um arquivo PDF, OFX, CSV ou XLSX de até 8 MB
Then o web envia `POST /api/importacoes/analisar` (multipart `arquivo` + `origem=CONTA`)
And se o CSV/XLSX não tiver cabeçalhos reconhecidos automaticamente, a API responde `{ precisaMapeamento: true, colunasDisponiveis }` e o modal exibe o passo de mapeamento de colunas (`Data`, `Valor`, `Descrição`) antes de reenviar `mapeamento`
And a API responde `200` com `origem`, `recurso: 'DINHEIRO'`, `parser`, `saldoExtrato`, `totalDetectadas`, `duplicatas` e `linhas[]` com `categoriaId` sugerida (regras → histórico → ajuste de saldo)
And o modal abre o passo de preview
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/importService.test.js` › "analisarArquivo" › "marca duplicatas e sugere categorias"; `Codigo/Pulso/api/tests/unit/middlewares/statementImportUploadMiddleware.test.js`; `Codigo/Pulso/api/tests/unit/parsers/index.test.js`; `Codigo/Pulso/web/tests/unit/components/importStatementModal.test.jsx`

### Scenario 2: Benefícios VA/VR/VT com categoria compatível
Given um extrato de VR com uma compra cuja categoria sugerida é incompatível com VR
When a análise sugere categorias
Then a linha recebe a categoria de ajuste de saldo do benefício
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/importService.test.js` › "força categoria de ajuste em origem benefício incompatível"; `Codigo/Pulso/api/tests/unit/utils/importBeneficioUtils.test.js` › "categoriaCompativelImportacao"

### Scenario 3: Preview editável e duplicatas
Given o preview com uma linha cujo hash (data + valor + descrição) já existe
When o usuário revisa as linhas
Then a linha aparece como "Duplicata", desmarcada e não incluível
And o usuário pode trocar a categoria e marcar/desmarcar as demais ("Selecionar todas (exceto duplicatas)")
And os cards mostram "Detectadas", "Para importar" e "Duplicatas"
- **Evidência:** `Codigo/Pulso/api/tests/unit/utils/importHashUtils.test.js` › "buildImportHash" › "gera hash estável para a mesma combinação", "usa valor absoluto e normaliza descrição" (⚠️ parcial: `ImportPreviewStep` sem teste)

### Scenario 4: Confirmação com ajuste de saldo
Given linhas selecionadas e `saldoExtrato` diferente do saldo do recurso após a importação
When o usuário confirma (`POST /api/importacoes/confirmar`)
Then as linhas novas e um lançamento de ajuste de saldo são gravados em `prisma.$transaction`
And a API responde `{ importadas, ajusteSaldo, saldoExtrato, ignoradas, duplicatasIgnoradas }`
And o web mostra toast de sucesso, chama `onImported()` (recarrega o dashboard) e fecha o modal
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/importService.test.js` › "importa linhas novas e ignora duplicatas", "aplica ajuste de saldo quando saldoExtrato diverge", "permite só ajuste de saldo sem linhas novas", "não aplica ajuste quando delta é zero"

### Scenario 5: PDF via Gemini
Given um PDF que os parsers locais não reconhecem
When a análise roda
Then o texto (ou o binário) é enviado ao Gemini com o modelo `GEMINI_PDF_MODEL` autenticando via header `x-goog-api-key` (sem expor a chave na URL nem em mensagens de erro/logs)
And sem `GEMINI_API_KEY_PDF` a API responde `503` "Importação de PDF requer GEMINI_API_KEY_PDF configurada no servidor"
And cota esgotada vira `429`; PDF sem transações reconhecidas vira `422`
- **Evidência:** `Codigo/Pulso/api/tests/unit/parsers/extractPdfText.test.js`; `Codigo/Pulso/api/tests/unit/parsers/pdfParser.test.js` › "pdfParser — autenticação Gemini via header (SEC-09 / PULSO-TASK-175)"

### Scenario 6: Arquivo e payload inválidos
Given um usuário autenticado
When envia um arquivo fora de PDF/OFX/CSV/XLSX, um arquivo acima de 8 MB, nenhum arquivo, origem fora de CONTA/VT/VA/VR, ou `mapeamento` com JSON inválido / não-objeto
Then a API responde `400` com "Formato inválido. Envie um arquivo PDF, OFX, CSV ou XLSX.", "Arquivo deve ter no máximo 8 MB", "Arquivo é obrigatório", "Origem de importação inválida" ou "Mapeamento de colunas inválido"
And o web já bloqueia extensões não suportadas com o toast "Use um arquivo PDF, OFX, CSV ou XLSX para {tipo}."
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/statementImportUploadMiddleware.test.js`; `Codigo/Pulso/api/tests/unit/controllers/importController.test.js`; `Codigo/Pulso/api/tests/unit/services/importService.test.js` › "rejeita origem inválida"; `Codigo/Pulso/api/tests/unit/schemas/importSchemas.test.js`; `Codigo/Pulso/web/tests/unit/components/importStatementModal.test.jsx`

### Scenario 7: Erros na confirmação
Given um payload de confirmação
When nenhuma linha é selecionada e não há saldo, a categoria não pertence ao usuário ou é de outro tipo, ou todas as linhas são duplicatas
Then a API responde `400` "Selecione ao menos uma transação para importar" / "Categoria inválida na importação" / "Categoria \"{nome}\" incompatível com {tipo}", ou `409` "Todas as linhas selecionadas são duplicatas"
- **Evidência:** `Codigo/Pulso/api/tests/unit/services/importService.test.js` › "exige ao menos uma linha ou saldo", "rejeita categoria inválida ou incompatível", "retorna 409 quando todas são duplicatas e sem ajuste"

### Scenario 8: Autenticação e isolamento (segurança)
Given uma request sem JWT válido
When chama `/api/importacoes/analisar` ou `/confirmar`
Then a API responde `401`
And, autenticado, a dedupe, as categorias aceitas e as transações gravadas usam sempre `req.user.id`; uma linha marcada `duplicata: false` pelo cliente é rechecada no servidor
- **Evidência:** `Codigo/Pulso/api/tests/unit/middlewares/authMiddleware.test.js` › "rejeita quando header não existe" (⚠️ parcial: rotas de importação sem teste de integração)
