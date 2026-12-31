---
card_id: "PULSO-EPIC-025"
title: "Vale Transporte"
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
  - "web"
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [EPIC] Vale Transporte

> **Contexto:** Controle do VT recebido, usado e vendido, com saldo e perda ou ganho das vendas. A base está entregue (RF-059–063 e RF-066).

**Refs:** RF-059–063 · RF-066 · RF-433–452

## 📏 Decisões

- O acúmulo da sobra é opcional, porque varia com o modelo da empresa.
- A venda por CLT continua permitida com aviso.

## 🎨 Protótipo

- Vale Transporte: `telas/ValeTransporte.dc.html`
- Acertar saldo: `telas/VtAju.dc.html`
- Na sexta, a pergunta: `telas/VtSexta.dc.html`
- Minha rotina: `telas/VtRot.dc.html`
- Confirmar a semana: `telas/VtSem.dc.html`
- Sem rotina, home office: `telas/VtCasa.dc.html`
- Usei passagem: `telas/VtUso.dc.html`
- A passagem mudou: `telas/VtTar.dc.html`
- Quando sobra, dá pra vender: `telas/VtSobra.dc.html`
- Venda fiado: `telas/VtFia.dc.html`
- Venda, aviso antes pra CLT: `telas/VtVenC.dc.html`
- CLT, seu vale compensa?: `telas/VtClt.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Um saldo só; confirmar o uso é opcional

## 🔗 Sub-issues

- PULSO-FEAT-186
- PULSO-FEAT-187
- PULSO-FEAT-188
- PULSO-FEAT-189
- PULSO-FEAT-190
- PULSO-FEAT-275

## 📋 Resumo

### ✅ Concluído
- Recebido, usos, vendas, histórico, perda ou ganho e saldo do mês

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- FEAT-186 primeiro, depois FEAT-187 a 189
- FEAT-190 na fase 2
