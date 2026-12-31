---
card_id: "PULSO-TASK-392"
title: "Tela: Segurança da conta e do acesso"
status: "Done"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-151"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Segurança da conta e do acesso

> **Contexto:** Feature PULSO-FEAT-151 · Épico PULSO-EPIC-001 · site

## 🎨 Protótipo

- Digitou o nome de usuário: `telas/EnNome.dc.html`
- Google, o aceite dos termos: `telas/EnGoogle.dc.html`
- Link enviado: `telas/EnLink.dc.html`
- Link do email venceu: `telas/EnVenc1.dc.html`
- Link da senha venceu: `telas/EnVenc2.dc.html`
- Confirma o email: `telas/EnConfirma.dc.html`
- Senha nova: `telas/EnNova.dc.html`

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

- Todos os estados de erro do login estão desenhados, com o que fazer em cada um
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [x] Login com senha pelo email (RF-303)
- [x] Entrar com o Google confirma a conta de mesmo email (RF-304)
- [x] Aceite dos termos guardado com data e versão, também no cadastro pelo Google (RF-305)
- [x] Redefinir a senha envia o email de senha alterada (RF-306)
- [x] Reenvio de verificação com resposta única (RF-307)
- [x] Tokens guardados como hash, com as sessões abertas mantidas (RF-308)
- [x] Conta só com Google recebe orientação ao pedir recuperação de senha (RF-309)
- [x] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [x] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [x] Funciona só com o teclado e com leitor de tela
- [x] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-391 — API: Segurança da conta e do acesso
- PULSO-TASK-321 — Entrar, criar conta e recuperar senha no visual novo

## 📋 Resumo

### ✅ Concluído
- API, telas atuais e testes entregues em 31/12/2026

### ⏳ Pendente
- Visual novo destas telas no PULSO-EPIC-028
