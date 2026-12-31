---
card_id: "PULSO-EPIC-033"
title: "Investimentos"
status: "Backlog"
type: "Epic"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [EPIC] Investimentos

> **Contexto:** O jardim: cada investimento é uma planta. Mostra quanto rendeu, quanto cai no bolso depois do imposto e ensina sem indicar onde investir.

**Refs:** RF-914 a RF-943 · módulo novo, nascido no protótipo aprovado em 30/12/2026

## 🎭 Telas e fluxos

| Rota | Tela |
|------|------|
| `/investments` | Investimentos |

## 🔗 Integrações

- Metas e Poupança: aparecem no jardim
- Início: tudo que você tem
- Calendário: vencimentos, rendimentos e dia de regar
- Relatórios: Imposto de Renda
- Renda extra: do bolo pro jardim

## ⚠️ Regras

- Módulo desligado até a pessoa ligar em Configurações
- O Pulso mostra e faz conta; não indica onde investir
- Só APIs gratuitas; as chaves ficam no servidor e as respostas têm cache
- A licença de uso da brapi no plano gratuito precisa ser confirmada antes de publicar; sem ela, o preço de ação é digitado
- Alíquotas, IOF, garantia e códigos do Imposto de Renda precisam ser conferidos na fonte oficial antes de publicar
- Colocar dinheiro num investimento não conta como gasto

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Investimentos (ligar em Configurações, "O que você usa")
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-FEAT-298 — Taxas e preços por API gratuita
- PULSO-FEAT-299 — Jardim: cadastrar e acompanhar
- PULSO-FEAT-300 — Importar da B3
- PULSO-FEAT-301 — Planejar: comparar e simular
- PULSO-FEAT-302 — Cuidar: vencimentos, reserva e proteção
- PULSO-FEAT-303 — Histórico, foto do ano e jardim de alguém
- PULSO-FEAT-304 — Imposto de Renda e me explica do zero

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
