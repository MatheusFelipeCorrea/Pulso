# Spec BDD — Exportação de relatórios (PDF, Excel e CSV)

## Feature: Exportar o relatório do período

### Scenario 1: Abrir o menu de exportação
Given a tela `/reports` com o resumo carregado
When o usuário clica em "Exportar"
Then abre um menu com "Relatório em PDF", "Planilha Excel" e "Transações em CSV"
And o foco vai para o primeiro item; setas navegam e Esc fecha devolvendo o foco ao botão
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/reportExportMenu.test.jsx` › "abre o menu com os 3 formatos e navega pelo teclado"

### Scenario 2: Sem dados, o botão fica desabilitado
Given o resumo ainda não carregou (ou está recarregando)
When a tela renderiza o cabeçalho
Then o botão "Exportar" fica desabilitado
- **Evidência:** `reportExportMenu.test.jsx` › "fica desabilitado sem dados do relatório"

### Scenario 3: Nome do arquivo segue o período
Given o filtro em Mês (2026-12), 6M (até 2026-12), 3M (até 2027-01) ou Ano (2025)
When o arquivo é gerado
Then o sufixo é `2026-12`, `2026-07_a_2026-12`, `2026-11_a_2027-01` ou `2025`
And o PDF/Excel usam `pulso-relatorio-…` e o CSV `pulso-transacoes-…`
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/reportExports.test.js` › "nome do arquivo exportado" › "usa o mês, o intervalo ou o ano do filtro", "monta prefixo, sufixo e extensão"; `reportExportMenu.test.jsx` › "exporta a planilha Excel com o intervalo no nome"

### Scenario 4: CSV abre certo no Excel pt-BR
Given transações do período
When o usuário exporta o CSV
Then o arquivo começa com BOM UTF-8, usa `;` e o cabeçalho "Data;Descrição;Tipo;Categoria;Recurso;Valor;Tags"
And datas saem `dd/mm/aaaa` e valores com vírgula decimal sem separador de milhar (`1234,50`)
- **Evidência:** `reportExports.test.js` › "gera UTF-8 com BOM, `;` e cabeçalho em pt-BR", "valor do CSV usa vírgula decimal sem separador de milhar"; `reportExportMenu.test.jsx` › "exporta o CSV das transações do período"

### Scenario 5: CSV protegido contra texto especial e fórmulas
Given uma descrição com `;` e aspas, ou começando com `=`
When o CSV é gerado
Then o campo vai entre aspas com aspas duplicadas
And o texto que viraria fórmula ganha `'` na frente
- **Evidência:** `reportExports.test.js` › "escapa `;` e aspas e neutraliza fórmulas"

### Scenario 6: Transferência mostra origem e destino
Given uma transferência de Dinheiro para Poupança
When é exportada
Then Tipo é "Transferência" e Recurso é "Dinheiro → Poupança"
- **Evidência:** `reportExports.test.js` › "transferência mostra origem → destino", "formata datas e recursos de transferência"

### Scenario 7: CSV de período vazio
Given um período sem transações
When o usuário exporta o CSV
Then aparece o toast "Nada para exportar neste período" e nenhum arquivo é baixado
- **Evidência:** `reportExportMenu.test.jsx` › "CSV de período vazio avisa e não baixa nada"

### Scenario 8: Planilha Excel com 7 abas formatadas
Given o resumo e as transações do período
When o usuário exporta o Excel
Then o arquivo tem as abas Resumo, Transações, Receitas x Despesas, Gastos por recurso, Evolução do saldo, Maiores gastos e Categorias
And os cabeçalhos são roxos com texto branco, a primeira linha fica congelada e com autofiltro
And datas são datas do Excel (`dd/mm/yyyy`) e valores são números com formato R$
And a aba Resumo traz a logo do Pulso, cartões e tabelas delimitadas
And os gráficos "Receitas x despesas" e "Evolução do saldo acumulado" são gráficos nativos do Excel (interativos), com séries apontando para as abas de dados
And o arquivo gerado é lido de volta sem erro, com ou sem a logo
- **Evidência:** `reportExports.test.js` › "montarWorkbookRelatorio" › "cria as 7 abas com cabeçalho congelado, autofiltro e formatos", "resumo tem cabeçalho delimitado, cartões espaçados e tabelas com bordas", "injeta gráficos nativos ligados às abas de dados, ao lado da logo", "cria o desenho da aba quando não há logo"

### Scenario 9: Excel de período vazio
Given um período sem movimentações
When o Excel é gerado
Then as abas de tabela mostram "Sem movimentações neste período" (sem autofiltro)
- **Evidência:** `reportExports.test.js` › "período vazio deixa a mensagem nas abas"

### Scenario 10: PDF do relatório
Given o resumo do período e o usuário "Matheus Felipe"
When o usuário exporta o PDF
Then é gerado um PDF A4 válido com o nome do usuário, sem buscar as transações
And com ou sem movimentações o PDF é gerado (vazio mostra "Sem movimentações neste período")
- **Evidência:** `reportExports.test.js` › "ReportPdfDocument" › "renderiza um PDF válido com e sem movimentações"; `reportExportMenu.test.jsx` › "exporta o PDF com o nome do usuário"

### Scenario 11: Gráficos exportados
Given a série mensal do período
When os gráficos são desenhados para exportação
Then o eixo Y tem valores redondos e inclui o zero
And as barras fora do período selecionado ficam esmaecidas
And pontos de saldo negativo ficam vermelhos
- **Evidência:** `reportExports.test.js` › "escala do eixo Y é redonda e inclui o zero", "barras de receitas e despesas esmaecem fora do destaque", "saldo negativo vira ponto vermelho"

### Scenario 12: Período grande demais (422)
Given a API responde 422 "Período grande demais para exportar. Escolha um intervalo menor."
When o usuário exporta o CSV ou o Excel
Then o toast de erro mostra essa mensagem, nada é baixado e o botão volta a ficar habilitado
- **Evidência:** `reportExportMenu.test.jsx` › "mostra a mensagem da API quando o período é grande demais"

### Scenario 13: Bibliotecas pesadas só no clique
Given o build de produção
When a tela `/reports` carrega
Then `exceljs` e `@react-pdf/renderer` ficam em chunks separados, importados dinamicamente na exportação
- **Evidência:** `reportExportMenu.test.jsx` › "carregamento sob demanda das bibliotecas de exportação" › "a página e o menu não importam ExcelJS, JSZip nem react-pdf de forma estática"; `npm run build` (chunks `exceljs.min-*.js` e `react-pdf.browser-*.js`)

### Scenario 14: Sair da tela durante a exportação
Given uma exportação de CSV ou Excel buscando as transações
When o usuário sai da tela de Relatórios antes de terminar
Then a busca é cancelada e nada é baixado nem avisado
- **Evidência:** `reportExportMenu.test.jsx` › "sair da tela no meio da exportação cancela a busca sem baixar nem avisar"

### Scenario 15: Palavra longa no PDF
Given uma transação com descrição sem espaços maior que a coluna (URL, código)
When o PDF é gerado
Then a palavra é quebrada em pedaços dentro da célula, sem vazar da tabela
And palavras comuns continuam inteiras
- **Evidência:** `reportExports.test.js` › "pdfTexto" › "parte só palavras sem espaço longas demais para a coluna"; "ReportPdfDocument" › "renderiza um PDF válido com e sem movimentações"
