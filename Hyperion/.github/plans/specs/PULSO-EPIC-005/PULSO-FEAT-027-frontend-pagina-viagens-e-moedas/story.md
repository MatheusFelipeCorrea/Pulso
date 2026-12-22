# Frontend — página viagens e moedas

- **Card:** PULSO-FEAT-027 · **Épico:** PULSO-EPIC-005 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-033 · RF-034 · RF-035 · RF-036 · RF-037 · RF-042 · RN-071

## User Story
Como usuário do Pulso, quero uma página única com conversor, moedas favoritas, gráfico de câmbio e minhas viagens, para acompanhar o câmbio e gerenciar meus planos de viagem no mesmo lugar.

## Critérios de Aceite (alto nível)
- [x] Rota `/trips` (`TripsPage`) com título "Viagens e Moedas" e carga paralela de catálogo, favoritas, viagens, metas ativas e grupos.
- [x] `TripQuickConverter` converte entre BRL e a moeda escolhida (nos dois sentidos), com botão de inverter e rótulo da cotação.
- [x] `TripFavoriteCurrencies` + `AddFavoriteCurrencyModal`: lista com variação %, remoção pela estrela e inclusão filtrando moedas já favoritas; o limite de 8 é aplicado pela API.
- [x] `TripExchangeChart` com períodos 7d/30d/90d e resumo atual/mínima/máxima/variação (RF-035).
- [x] `TripList` + `TripCard` com capa, pretensões, total, meta e "Ver detalhes" → `/trips/:id`.
- [x] `TripFormModal` (criar/editar, meta opcional, vínculo a grupo) e `DeleteTripModal`.
- [x] Criação de meta inline via `GoalFormModal`.
- [x] Status "Atualizado há X min · dd/mm/aaaa hh:mm" a partir do `atualizadoEm` das favoritas (RN-071).

## Fora de Escopo
- Página de detalhe da viagem (PULSO-FEAT-028).
- Regras de validação do servidor (PULSO-FEAT-023 / PULSO-FEAT-024).
