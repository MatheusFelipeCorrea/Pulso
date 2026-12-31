---
card_id: "PULSO-EPIC-007"
title: "Homepage Pública"
status: "Backlog"
type: "Epic"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: "2026-08-26T15:29:27.000Z"
categories:
  - "web"
  - "Frontend"
  - "UX / UI"
  - "Mobile"
---


# [EPIC] Homepage Pública

> **Contexto:** Landing page pública em `/` apresentando o Pulso — hero, funcionalidades, público-alvo, benefícios, depoimentos, CTAs e download do app; sem backend dedicado.

**Refs:** RF-084–087 · RF-493–519

> **Revisão dez/2026:** correções, conteúdo atualizado, formulário de contato, conversão e fase 2 de crescimento.

## 🎯 Objetivos

- Homepage pública acessível sem autenticação (RF-084)
- CTAs "Começar Grátis" → `/register` e "Entrar" → `/login` (RF-085)
- Seções dos principais módulos com badges "Em breve"/"Beta" onde aplicável (RF-086)
- Layout responsivo com paleta Vital Purple e dark mode (RF-087)
- Redirect usuário autenticado via `DEFAULT_AUTHENTICATED_ROUTE`
- Navegação por âncoras (`#funcionalidades`, `#para-quem`, etc.) + hash scroll
- Header público compartilhado com login/cadastro
- Páginas legais `/termos` e `/privacidade` linkadas no footer
- Preview ilustrativo do dashboard e mockup mobile na landing

## 🎭 Telas e fluxos

| Rota | Tela | Fluxos principais |
|------|------|-------------------|
| `/` | Landing Page | Scroll seções; CTA cadastro; redirect se logado |
| `/termos` | Termos de uso | Documento legal estático |
| `/privacidade` | Política de privacidade | Documento legal estático |

## 🔗 Integrações

| Módulo | Integração |
|--------|------------|
| Autenticação | `GuestRoute`, `LandingPage` redirect, `PublicHeader` em login/register |
| Design System | `Button`, `PulsoBrand`, `useTheme`, tokens Vital Purple |
| App downloads | Arquivos em `public/downloads/` (.apk, .ipa) |

## 🎨 Protótipo

- Home: `telas/Home.dc.html`
- O formulário de contato: `telas/Contato.dc.html`
- Mensagem enviada: `telas/HmCtOk.dc.html`
- Não deu pra mandar: `telas/HmCtEr.dc.html`
- 3 por hora: `telas/HmCtLi.dc.html`
- Prévia no Google e no WhatsApp: `telas/Previa.dc.html`
- Termos: `telas/Termos.dc.html`
- Cadastro com o perfil já marcado: `telas/HmPf.dc.html`
- Demonstração, sem criar conta: `telas/HmDm.dc.html`
- Acordando o sistema: `telas/HmSi.dc.html`
- Voltou: `telas/HmSi2.dc.html`
- Fora do ar: `telas/HmSi3.dc.html`
- Sem internet: `telas/HmSi4.dc.html`
- Convite da casa: `telas/HmCv.dc.html`
- Convite do grupo: `telas/HmCv2.dc.html`
- Convite vencido: `telas/HmCv3.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- O download do aplicativo volta para a homepage; no computador o Pulso é só o site

## 🔗 Sub-issues

- PULSO-FEAT-036
- PULSO-FEAT-037
- PULSO-FEAT-038
- PULSO-FEAT-039
- PULSO-FEAT-201
- PULSO-FEAT-202
- PULSO-FEAT-203
- PULSO-FEAT-204

## 📋 Resumo

### ✅ Concluído
- Escopo RF-084–087 mapeado
- Hierarquia Epic → 4 Features → 8 Tasks definida

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Revisão dez/2026: PULSO-FEAT-201 a 204
