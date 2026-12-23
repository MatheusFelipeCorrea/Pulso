# Rollover e status por categoria

- **Card:** PULSO-FEAT-047 · **Épico:** PULSO-EPIC-009 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-110 · RF-114 · RF-150 · RN-055 · RN-059 · RN-170

## User Story
Como usuário com orçamento mensal, quero ver quanto já gastei e quanto resta em cada categoria, com status visual, e herdar a sobra do mês anterior quando eu ativar o rollover, para controlar meus gastos sem perder o que economizei.

## Critérios de Aceite (alto nível)
- [x] `calcularGastosPorCategoria` soma transações `DESPESA` do usuário entre o 1º e o último dia do mês (23:59:59.999).
- [x] Status por categoria: `normal` (< 80%), `alerta` (≥ 80%), `estourado` (≥ 100%).
- [x] `calcularValorRollover` devolve a sobra positiva do mês anterior somente se ele tinha `rolloverAtivo`; estouro não é herdado.
- [x] Rollover aplicado só na criação da categoria no mês (salvar categoria nova ou copiar); editar mês existente não recalcula.
- [x] `resumo.orcamentoExcedeRenda` só é `true` quando a renda planejada é > 0 e o total de limites a supera (RN-059).
- [x] `valorRollover` e `rolloverAtivo` expostos no status por categoria.

## Fora de Escopo
- Notificações de 80%/100% (PULSO-FEAT-048).
- Exibição na tela (PULSO-FEAT-049 e PULSO-FEAT-050).
