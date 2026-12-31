---
card_id: "PULSO-EPIC-032"
title: "Renda extra"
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

# [EPIC] Renda extra

> **Contexto:** Para quem vende bolo, presta serviço, revende ou dá aula: quanto sobra de verdade, quem deve, quanto cobrar e se dá para viver disso.

**Refs:** RF-886 a RF-913 · módulo novo, nascido no protótipo aprovado em 30/12/2026

## 🎭 Telas e fluxos

| Rota | Tela |
|------|------|
| `/side-income` | Renda extra |

## 🔗 Integrações

- Transações: a venda paga vira receita
- Calendário: entregas e clientes fixos
- Mercado: preço dos ingredientes
- Metas e Investimentos: do bolo pro jardim
- Trabalho: valor da hora
- Dívidas: venda fiado

## ⚠️ Regras

- Módulo desligado até a pessoa ligar em Configurações
- Taxas de maquininha e aplicativo são informadas pelo usuário
- O limite do MEI e o valor do boleto precisam ser conferidos antes de publicar
- O catálogo nunca mostra lucro, telefone ou nome completo sem autorização
- O Pix usa a chave cadastrada; o Pulso não confirma recebimento

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Renda extra (ligar em Configurações, "O que você usa")
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-FEAT-292 — Vender: produtos, vendas e fiado
- PULSO-FEAT-293 — Cobrar, catálogo, combo e modo feira
- PULSO-FEAT-294 — Pedidos, clientes e proposta
- PULSO-FEAT-295 — Preço: receita, taxas e equipamento
- PULSO-FEAT-296 — Negócio: caixa, MEI, estoque e datas
- PULSO-FEAT-297 — Do bolo pro jardim

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
