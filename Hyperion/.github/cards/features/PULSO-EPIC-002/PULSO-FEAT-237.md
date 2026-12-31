---
card_id: "PULSO-FEAT-237"
title: "Ajustes da importação"
status: "Backlog"
type: "Feature"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-002"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [FEATURE] Ajustes da importação

> **Contexto:** Épico PULSO-EPIC-002 · Importação de Dados · revisão de dez/2026 · RF-695, RF-697 a RF-700, RF-702 a RF-704

## ✅ Critérios de aceite

- [ ] Usuário decide a duplicada (RF-695)
- [ ] Transferência no OFX (RF-697)
- [ ] Acentos preservados (RF-698)
- [ ] Valores sem centavos (RF-699)
- [ ] Arquivos grandes (RF-700)
- [ ] Débito e crédito (RF-702)
- [ ] Aviso antes da IA (RF-703)
- [ ] Mostrar linhas não entendidas (RF-704)
- [ ] Há um aviso antes do primeiro PDF enviado à IA

## 🎨 Protótipo

- Confere antes de entrar: `telas/ImCon.dc.html`
- Antes de ler o PDF: `telas/ImIa.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-560 — API: Ajustes da importação
- PULSO-TASK-561 — Tela: Ajustes da importação
