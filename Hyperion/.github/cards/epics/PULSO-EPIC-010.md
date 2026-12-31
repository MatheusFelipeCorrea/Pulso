---
card_id: "PULSO-EPIC-010"
title: "Planejamento de Compra"
status: "Backlog"
type: "Epic"
priority: "Highest"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:30.000Z"
categories:
  - "web"
  - "Backend"
  - "Banco de Dados"
  - "Frontend"
  - "Integração Externa"
  - "Regra de Negócio"
---


# [EPIC] Planejamento de Compra

> **Contexto:** Lista de desejos com prioridade, estimativa de tempo via sobra mensal, simulação à vista vs parcelado, alerta de comprometimento da renda, vínculo com meta e “Comprei!” gerando transação.

**Refs:** RF-133–138 · RF-668–694 · RN-087–093

> **Revisão dez/2026:** correções, fila de compras, compra com preço e forma reais, custos, pós-compra e fase 2. RN-087 (cada item usa a sobra inteira) é substituída por RF-668.

## 🎯 Objetivos

- Registrar item desejado com nome, valor, prioridade e categoria (RF-133)
- Calcular meses para comprar: valor ÷ sobra mensal (RF-134, RN-087)
- Sobra mensal = média (receita − despesa) dos últimos 3 meses (RN-088)
- Simular à vista vs parcelado (nº de parcelas 1–48) (RF-135, RN-089)
- Alertar comprometimento de parcelas vs renda (>20% atenção, >30% arriscado) (RF-136, RN-090–091)
- Vincular item a meta existente ou criar meta no fluxo (RF-137)
- Marcar “Comprei!” → cria despesa + conclui meta vinculada (RF-138, RN-092–093)
- Imagem do item: URL, og:image do link, Wikimedia ou upload
- Painel: resumo, dicas do dia, categorias, histórico de comprados

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/purchase-planning` | Planejamento de Compra | CRUD itens, simular parcelas, vincular meta, comprar, histórico |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Transações | `marcarComprado` cria DESPESA (categoria Compras ou informada) |
| Metas | Vincular / criar meta; concluir ao comprar (RN-093) |
| Config. financeira | `obterRendaMensalPlanejada` (`userFinanceUtils`) |
| Imagens | `purchaseItemImageService` + storage local |

## 🎨 Protótipo

- Planejar compra: `telas/Compras.dc.html`
- Um desejo por dentro: `telas/CpDet.dc.html`
- Comprei usando a meta: `telas/CpMeta.dc.html`
- Comprei no cartão: `telas/CpCom.dc.html`
- Depois de comprar: `telas/CpTem.dc.html`
- Dinheiro extra: `telas/CpExt.dc.html`
- Desenhos pra compra: `telas/DsCompra.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-FEAT-052
- PULSO-FEAT-053
- PULSO-FEAT-054
- PULSO-FEAT-055
- PULSO-FEAT-056
- PULSO-FEAT-057
- PULSO-FEAT-232
- PULSO-FEAT-233
- PULSO-FEAT-234
- PULSO-FEAT-235
- PULSO-FEAT-236

## 📋 Resumo

### ✅ Concluído
- Escopo RF-133–138 e RN-087–093 mapeado
- Hierarquia Epic → 6 Features → 12 Tasks definida

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Revisão dez/2026: PULSO-FEAT-232 a 236
