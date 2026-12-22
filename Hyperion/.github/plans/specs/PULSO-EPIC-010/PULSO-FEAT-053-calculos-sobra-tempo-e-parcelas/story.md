# Cálculos — sobra, tempo e parcelas

- **Card:** PULSO-FEAT-053 · **Épico:** PULSO-EPIC-010 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-134, RF-135, RF-136 · RN-087, RN-088, RN-089, RN-090, RN-091

## User Story
Como usuário do Pulso, quero saber em quantos meses consigo comprar um item com minha sobra mensal e quanto da minha renda cada parcela compromete, para decidir entre comprar à vista ou parcelado com segurança.

## Critérios de Aceite (alto nível)
- [x] `calcularSobraMensal`: média de (receita − despesa) do mês atual e dos 2 anteriores, com piso 0 (RN-088)
- [x] `calcMesesParaComprar`: `ceil(valorRestante ÷ sobra)`; `null` se sobra ≤ 0; `0` se nada resta (RN-087)
- [x] `calcParcela` = valor ÷ parcelas (mínimo 1) e `calcComprometimento` = parcela ÷ renda × 100, com 1 casa decimal (RN-089, RN-090)
- [x] Níveis: `saudavel` (≤ 20%), `atencao` (> 20% e ≤ 30%), `arriscado` (> 30%) (RN-091)
- [x] Com meta vinculada, o tempo estimado usa o `valorRestante` da meta
- [x] `inferirCategoria` por palavras-chave no nome
- [x] Dicas do dia rotativas e determinísticas (`selecionarDicasDoDia`, 4 por dia)
- [x] Renda: `rendaMensalPlanejada` → `valorSalario` → receitas do mês atual
- [ ] Alerta pelo comprometimento **total** de parcelas > 30% (RN-091): o código calcula a **média** por item (`mediaImpactoRenda`)

## Fora de Escopo
- Juros no parcelamento (a simulação é valor ÷ parcelas, sem juros)
- Consideração de parcelas já existentes em outros módulos (dívidas, cartão)
