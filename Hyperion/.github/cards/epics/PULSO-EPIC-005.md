---
card_id: "PULSO-EPIC-005"
title: "Viagens e Moedas"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:25.000Z"
categories:
  - "web"
  - "Backend"
  - "Banco de Dados"
  - "Frontend"
  - "Integração Externa"
  - "Regra de Negócio"
---


# [EPIC] Viagens e Moedas

> **Contexto:** Planejamento de viagens com pretensões de gasto por categoria, conversor e cotações de moedas, histórico de câmbio, favoritas, busca de destinos (GeoNames + catálogo), capas de destino e estimativas de passagem; vínculo 1:1 com meta financeira.

**Refs:** RF-033–043 · RF-198–200 · RF-374–394 · RN-069–074

> **Revisão dez/2026:** o planejamento e o câmbio estão entregues. Entram correções e o acompanhamento da viagem antes, durante e depois.

## 🎯 Objetivos

- Cotações atualizadas via AwesomeAPI/Frankfurter com cache 5 min (RF-033, RN-071)
- Conversor BRL ↔ moedas suportadas, inclusive par cruzado (RF-034)
- Gráfico de histórico de cotação com ponto ao vivo de hoje (RF-035)
- Moedas favoritas (até 8) com seed padrão USD/EUR/GBP (RF-036)
- CRUD de viagens pessoais: destino, moeda, data prevista, múltiplas simultâneas (RF-037, RF-042)
- Pretensões por 10 categorias (RN-074); total somado (RN-069); conversão BRL na UI (RF-039–040, RN-070)
- Observações com checklist, links e tipos (GERAL, CHECKLIST, LINK, DICA, DOCUMENTOS)
- Resolução de destino: GeoNames, catálogo BR/internacional, aeroportos IATA
- Capa de destino via Wikipedia/Commons no criar/editar (não no GET list)
- Estimativa de passagem avião/ônibus/trem com ajuste sazonal (Duffel/Amadeus opcionais + fallback)
- Vínculo viagem ↔ meta 1:1 com `@unique` em `metaId` (RF-043, RN-072, RN-073)

## 📏 Decisões

- Preços reais de passagem (RF-198–200): continuar buscando fontes gratuitas de API.
- A Amadeus self-service foi desligada em 17/07/2026 e não serve mais como fonte.
- A viagem é concluída no dia seguinte à volta.
- A porcentagem da reserva para imprevistos é definida pelo usuário em cada viagem; 10% é só o valor inicial, e pode ser zero.

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/trips` | Viagens e Moedas | Conversor rápido, favoritas, gráfico câmbio, lista viagens |
| `/trips/:id` | Detalhe viagem | Pretensões, observações, meta vinculada, insights transporte |
| Modal | Nova/Editar viagem | DestinationSearchPicker, moeda, data, meta opcional |
| Modal | Pretensão / Observação | CRUD por categoria ou checklist/link |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Metas | `metaId` 1:1; `TripDetailGoalCard`; criar meta inline na página |
| Grupos | `ViagemGrupo` — epic Grupos (viagem compartilhada) |
| AwesomeAPI | Cotações, conversão, histórico |
| GeoNames | Busca de destinos (`GEONAMES_USERNAME`) |
| Duffel / Amadeus | Preços reais de passagem (opcional, env) |
| Wikipedia/Commons | Capa do destino (`tripDestinationImageService`) |

## 🎨 Protótipo

- Viagens e moedas: `telas/Viagens.dc.html`
- Voos com preço de agora: `telas/VgVoos.dc.html`
- Procurando o preço: `telas/VgBusca.dc.html`
- Os sites não responderam: `telas/VgLimite.dc.html`
- Quem vende: `telas/VgVende.dc.html`
- Planejando, com pago e guardado: `telas/VgResumo.dc.html`
- Desenhos pra viagem: `telas/DsViagem.dc.html`
- Viajando, quanto dá pra gastar hoje: `telas/VgLa.dc.html`
- Gasto na moeda de lá: `telas/VgGasto.dc.html`
- Gastos, com passagem paga pela meta: `telas/VgPago.dc.html`
- Comprei, como pagou: `telas/VgPaga.dc.html`
- Passagem comprada, e ônibus e trem: `telas/VgOnibus.dc.html`
- Aviso de câmbio: `telas/VgAlvo.dc.html`
- Lembrete que vai pro Calendário: `telas/VgLembra.dc.html`
- Copiar viagem: `telas/VgCopia.dc.html`
- Comprei moeda: `telas/VgMoeda.dc.html`
- Já fui, o resumo final: `telas/VgFim.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Preços de passagem por várias fontes em rodízio, com cache; sem cruzeiro nem ônibus com horário

## 🔗 Sub-issues

- PULSO-FEAT-023
- PULSO-FEAT-024
- PULSO-FEAT-025
- PULSO-FEAT-026
- PULSO-FEAT-027
- PULSO-FEAT-028
- PULSO-FEAT-029
- PULSO-FEAT-170
- PULSO-FEAT-171
- PULSO-FEAT-172
- PULSO-FEAT-173
- PULSO-FEAT-174
- PULSO-FEAT-278

## 📋 Resumo

### ✅ Concluído
- Cotações, conversor, histórico, favoritas, viagens, pretensões, observações e vínculo com meta

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- FEAT-170 e FEAT-171 primeiro, depois FEAT-172 e FEAT-173
- FEAT-174 na fase 2
- RF-198–200: estudo de APIs gratuitas
