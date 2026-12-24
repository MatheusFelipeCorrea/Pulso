# Exportação de relatórios (PDF, Excel e CSV)

## Discovery
Épico: `PULSO-EPIC-018` (Relatórios Financeiros) · Card: `PULSO-FEAT-102` · Tela: `PULSO-FEAT-101` (`/reports`) · API consumida: `PULSO-FEAT-100` (`GET /api/reports/resumo` e `GET /api/reports/transacoes`).

## User Story
Como usuário do Pulso,
quero baixar o relatório do período em PDF e os dados em Excel e CSV,
para guardar, imprimir ou analisar em outra ferramenta.

## Acceptance Criteria (high-level)
- [x] Botão "Exportar" no cabeçalho de `/reports` abre um menu com **Relatório em PDF**, **Planilha Excel** e **Transações em CSV**
- [x] Exporta exatamente o período selecionado; nome do arquivo com o mês (`2026-12`), o intervalo (`2026-07_a_2026-12`) ou o ano (`2026`)
- [x] PDF A4 em fundo claro: capa roxa do Pulso (período, usuário, data de geração), comparativo, métricas, gráficos como imagem, gastos por recurso, maiores gastos, categorias e rodapé com paginação
- [x] Excel com 7 abas (Resumo com logo, tabelas delimitadas e gráficos nativos do Excel + 6 tabelas), cabeçalho roxo com texto branco, moeda R$, datas `dd/mm/aaaa`, primeira linha congelada, autofiltro e larguras ajustadas
- [x] CSV para o Excel pt-BR: UTF-8 com BOM, `;`, vírgula decimal; colunas Data; Descrição; Tipo; Categoria; Recurso; Valor; Tags
- [x] `@react-pdf/renderer` e `exceljs` só carregam no clique (chunks separados no build)
- [x] Botão mostra "Exportando…" e o toast confirma sucesso ou erro; o 422 de período grande mostra a mensagem da API
- [x] Período vazio: PDF e Excel saem com "Sem movimentações neste período"; CSV avisa "Nada para exportar neste período"

## Out of Scope
- Análise da categoria selecionada no PDF: o PDF traz a tabela de gastos por categoria (todas as categorias da janela do gráfico)
- Exportação no servidor ou envio por e-mail
- App mobile (adiado)

## Decisões
- CSV gerado por serializador próprio (sem `papaparse`) com proteção contra *CSV injection* (texto iniciado por `=`, `+`, `-`, `@` ganha `'`)
- Gráficos exportados são desenhados em SVG próprio com paleta clara fixa e rasterizados em PNG (canvas, escala 2×) para o PDF, iguais em qualquer tema; no Excel os gráficos são nativos (interativos), injetados no .xlsx e ligados às abas de dados
- `exceljs` traz avisos do `npm audit` em dependências transitivas (`unzipper`, só usado para leitura, e `uuid`); a correção exige `--force` com versão antiga. Aceito: geração apenas no navegador, sem leitura de arquivos do usuário
