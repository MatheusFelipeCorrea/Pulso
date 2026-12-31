---
card_id: "PULSO-TASK-429"
title: "API: Ajustes de viagem e preços"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-170"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes de viagem e preços

> **Contexto:** Feature PULSO-FEAT-170 · Épico PULSO-EPIC-005 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/viagemService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/moedaService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/viagemController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/repositories/viagemRepository.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/viagemSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/services/tripFlightPriceService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Buscar em rodízio e com cache: cache, Bright Data, SerpApi, HasData e Travelpayouts, sem estourar a cota de nenhuma; chaves só no servidor
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] O usuário deve poder editar uma viagem cuja data já passou (RF-374)
- [ ] A fonte de preços da Amadeus, desativada, deve ser removida ou substituída (RF-376)
- [ ] Todo preço de transporte deve indicar se é cotação real ou estimativa, e de quando é (RF-386)
- [ ] Não há busca de cruzeiro nem de passagem de ônibus com horário
- [ ] Quando os sites não respondem, a tela explica e mostra a última cotação guardada
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
