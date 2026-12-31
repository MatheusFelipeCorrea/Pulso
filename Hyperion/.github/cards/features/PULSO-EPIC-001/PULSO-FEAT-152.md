---
card_id: "PULSO-FEAT-152"
title: "Avisos e proteções extras da conta"
status: "Backlog"
type: "Feature"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-001"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Cibersegurança"
---

# [FEATURE] Avisos e proteções extras da conta

> **Contexto:** Épico PULSO-EPIC-001 · revisão de dez/2026 · RF-310 a RF-312

## ✅ Critérios de aceite

- [ ] Email quando houver acesso em um aparelho novo (RF-310)
- [x] Limite de tentativas por conta (RF-311)
- [ ] Verificação em duas etapas opcional, segunda fase (RF-312)

## 🎨 Protótipo

- Segurança: `telas/SgCfg.dc.html`
- Ligar, conectar o app: `telas/SgDu1.dc.html`
- Ligar, conferir o código: `telas/SgDu2.dc.html`
- Os códigos reserva: `telas/SgDu3.dc.html`
- O código das duas etapas: `telas/EnCodigo.dc.html`
- Muitas tentativas: `telas/EnLimite.dc.html`
- Clicou em Não fui eu: `telas/EnNaofui.dc.html`
- Emails de segurança: `telas/Emails.dc.html`
- Emails da conta: `telas/EmailsConta.dc.html`
- Código das duas etapas (celular): `telas/CelCod.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-393 — API: Avisos e proteções extras da conta
- PULSO-TASK-394 — Tela: Avisos e proteções extras da conta
