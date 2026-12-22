# Gráficos receitas/despesas e categorias

- **Card:** PULSO-FEAT-008 · **Épico:** PULSO-EPIC-002 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-009 · RF-010

## User Story
Como usuário autenticado, quero ver a evolução de receitas e despesas do mês e a distribuição dos meus gastos por categoria, para entender para onde vai meu dinheiro.

## Critérios de Aceite (alto nível)
- [x] `AreaChart` (Recharts) com receitas (verde) e despesas (vermelho), tooltip em BRL e totais no header.
- [x] Série completada com todos os dias do mês; agrupada por semana quando tem mais de 14 pontos ("Totais agrupados por semana").
- [x] Cores adaptadas ao tema claro/escuro via `useTheme` (`CHART_THEME`).
- [x] Navegação de mês por setas e `MonthPicker` (sem meses futuros) recarrega o dashboard.
- [x] Donut com top 5 categorias (cor, ícone, valor, %), agrupando o restante em "Outros", e estado vazio.
- [ ] Link "Ver transações" no gráfico: o código exibe "Ver relatório" (aponta para `/transactions`).

## Fora de Escopo
- Cálculo de `receitasDespesas` e `gastosPorCategoria` no backend (PULSO-FEAT-006).
