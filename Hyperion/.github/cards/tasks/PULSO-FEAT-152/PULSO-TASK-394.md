---
card_id: "PULSO-TASK-394"
title: "Tela: Avisos e proteções extras da conta"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-152"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Avisos e proteções extras da conta

> **Contexto:** Feature PULSO-FEAT-152 · Épico PULSO-EPIC-001 · site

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

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/Login.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/Register.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/ForgotPassword.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/auth/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/schemas/authSchemas.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/authService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Os emails de segurança seguem o desenho do protótipo, em claro e escuro
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Email quando houver acesso em um aparelho novo (RF-310)
- [x] Limite de tentativas por conta (RF-311)
- [ ] Verificação em duas etapas opcional, segunda fase (RF-312)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-393 — API: Avisos e proteções extras da conta
- PULSO-TASK-321 — Entrar, criar conta e recuperar senha no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
