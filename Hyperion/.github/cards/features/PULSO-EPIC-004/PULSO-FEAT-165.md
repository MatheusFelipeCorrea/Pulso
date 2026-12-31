---
card_id: "PULSO-FEAT-165"
title: "Dinheiro guardado e uso do valor"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-004"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Dinheiro guardado e uso do valor

> **Contexto:** Épico PULSO-EPIC-004 · revisão de dez/2026 · RF-353, RF-355, RF-365, RF-366 e RF-373

## ✅ Critérios de aceite

- [ ] Excluir meta pergunta o destino do guardado e mostra o efeito no saldo (RF-373)
- [ ] Só o que saiu do disponível pode ser devolvido; o "já estava guardado" não soma ao saldo
- [ ] Aporte sai do disponível e vira guardado; opção "já estava guardado" (RF-353)
- [ ] Aportes antigos ficam como já guardados
- [ ] Retirada com motivo, sem apagar histórico (RF-355)
- [ ] Transferência entre metas (RF-365)
- [ ] Registrar a despesa a partir do guardado ao realizar o objetivo (RF-366)
- [ ] A Poupança fica separada das metas, porque não é uma meta

## 🎨 Protótipo

- Guardar dinheiro: `telas/Guardar.dc.html`
- Tirar, com motivo: `telas/MtTirar.dc.html`
- Usar o dinheiro: `telas/MtUsar.dc.html`
- Excluir com dinheiro dentro: `telas/MtExcl.dc.html`
- Meta pronta pra usar: `telas/MtPronta.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-419 — API: Dinheiro guardado e uso do valor
- PULSO-TASK-420 — Tela: Dinheiro guardado e uso do valor
