---
card_id: "PULSO-FEAT-151"
title: "Segurança da conta e do acesso"
status: "Done"
type: "Feature"
priority: "High"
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

# [FEATURE] Segurança da conta e do acesso

> **Contexto:** Épico PULSO-EPIC-001 · revisão de dez/2026 · RF-303 a RF-309

## ✅ Critérios de aceite

- [x] Login com senha pelo email (RF-303)
- [x] Entrar com o Google confirma a conta de mesmo email (RF-304)
- [x] Aceite dos termos guardado com data e versão, também no cadastro pelo Google (RF-305)
- [x] Redefinir a senha envia o email de senha alterada (RF-306)
- [x] Reenvio de verificação com resposta única (RF-307)
- [x] Tokens guardados como hash, com as sessões abertas mantidas (RF-308)
- [x] Conta só com Google recebe orientação ao pedir recuperação de senha (RF-309)

## 🎨 Protótipo

- Digitou o nome de usuário: `telas/EnNome.dc.html`
- Google, o aceite dos termos: `telas/EnGoogle.dc.html`
- Link enviado: `telas/EnLink.dc.html`
- Link do email venceu: `telas/EnVenc1.dc.html`
- Link da senha venceu: `telas/EnVenc2.dc.html`
- Confirma o email: `telas/EnConfirma.dc.html`
- Senha nova: `telas/EnNova.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-391 — API: Segurança da conta e do acesso
- PULSO-TASK-392 — Tela: Segurança da conta e do acesso
