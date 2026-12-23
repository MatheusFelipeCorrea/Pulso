# Frontend — detalhe da viagem

- **Card:** PULSO-FEAT-028 · **Épico:** PULSO-EPIC-005 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-038 · RF-039 · RF-040 · RF-041 · RF-043 · RN-070

## User Story
Como usuário com uma viagem planejada, quero uma página de detalhe com minhas pretensões, observações, meta vinculada, total em BRL e na moeda local e estimativas de transporte, para acompanhar o orçamento da viagem em um só lugar.

## Critérios de Aceite (alto nível)
- [x] Rota `/trips/:id` busca a viagem, o catálogo, as metas ativas e, se a moeda não for BRL, a cotação da moeda do destino.
- [x] `TripDetailSummarySidebar` mostra "Total na moeda", "Total convertido (BRL)", a cotação utilizada com horário e o breakdown por categoria com percentuais.
- [x] `TripDetailExpensesSection` + `TripExpenseFormModal` + `DeleteTripExpenseModal` (criar, editar, excluir pretensões).
- [x] `TripDetailObservationsSection` + `TripObservationFormModal` + `DeleteTripObservationModal` (texto, link, checklist).
- [x] `TripDetailGoalCard` mostra o progresso da meta ou a ação "Vincular meta" (RF-043).
- [x] `TripTransportPriceInsights` (Avião/Ônibus/Trem) + `TripOriginPicker` com a origem salva em `localStorage`.
- [x] `CurrencyFlag`, `DestinationSearchPicker` e `CurrencySearchPicker` reutilizados; estilos responsivos em `trips.css`.
- [x] RN-070 no sentido do requisito (converter o custo da moeda local para BRL) — PULSO-TASK-215: as pretensões são digitadas na moeda da viagem e convertidas para BRL; pretensões antigas (gravadas em BRL) são convertidas para a moeda local.

## Fora de Escopo
- Regras de servidor de pretensões e observações (PULSO-FEAT-025).
- Cálculo das estimativas de passagem (PULSO-FEAT-026).
