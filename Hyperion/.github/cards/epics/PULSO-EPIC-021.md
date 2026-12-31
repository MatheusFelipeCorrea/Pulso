---
card_id: "PULSO-EPIC-021"
title: "Perfil e Configurações"
status: "Backlog"
type: "Epic"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
  - "UX / UI"
  - "Banco de Dados"
  - "Cibersegurança"
---

# [EPIC] Perfil e Configurações

> **Contexto:** o Módulo 10 tem só 2 dos 13 requisitos prontos. `/profile` e `/settings` mostram "em desenvolvimento" e saíram dos menus. Este épico entrega as duas telas, só na web, no visual do Pulso (claro e escuro), a partir dos protótipos do PO.

**Refs:** RF-073 · RF-074 · RF-075 · RF-076 (pronto) · RF-077 · RF-078 (pronto) · RF-103 · RF-104

## 🎯 Objetivos

1. Editar dados e foto
2. Trocar senha e controlar as sessões
3. Conectar e desconectar o Google
4. Escolher o modo de uso (Estagiário, CLT, PJ/Freelancer, Pessoa física) e informar receitas fixas
5. Ligar ou desligar a gamificação
6. Excluir a conta e os dados

## 🎭 Divisão das telas

| Tela | Blocos |
|------|--------|
| `/profile` (Meu Perfil) | Identidade · Dados pessoais e modo de uso · Segurança · Seu progresso · Zona de perigo |
| `/settings` (Configurações) | Benefícios e receitas · Preferências (tema, gamificação) · Integrações (Google Agenda) |
| Modais | Alterar senha · Sessões ativas · Excluir conta |

## 🧭 Ajustes em relação aos protótipos

| No protótipo | No épico | Motivo |
|------|------|------|
| Nível "Consciente", conquistas 5/12 | Elo (Bronze a Lendário) e total de 76 | É o que a gamificação usa hoje |
| Senha: 8 caracteres, número e maiúscula | Também minúscula e caractere especial | Mesma regra do cadastro |
| Localização da sessão (cidade) | Fora da primeira versão | Exige enviar o IP a um serviço externo |
| Menu com Carteiras, Investimentos e Categorias | Menu atual | Essas telas não existem |

## ❓ Decisões para o PO

A recomendação abaixo é a que os cards assumem.

| Tema | Recomendação |
|------|--------------|
| Trocar o email (RF-073 pede) | Bloqueado nesta versão, como no protótipo; a troca exige confirmar o email novo e vira card próprio |
| Telefone | Opcional; nenhum requisito pede e nada usa ainda |
| Grupo criado por quem exclui a conta | Passa para o membro mais antigo; só é apagado se não sobrar ninguém |
| Aportes e mensagens dessa pessoa nos grupos | Apagar junto (o total arrecadado do grupo diminui) |

## 🚫 Fora de escopo

- Onboarding guiado (RF-151 a 154), que reaproveita estes endpoints depois
- Recursos específicos de CLT e Freelancer (RF-145 a 149)
- Verificação em duas etapas
- App mobile

## ⚠️ Regras gerais

- Ações sensíveis (senha, Google, exclusão) pedem reautenticação e têm rate limit
- Migrations só aditivas
- Cada pessoa só acessa os próprios dados

## 🗺️ Ordem sugerida

121 (perfil) → 122 (segurança) → 123 (Google) → 124 (modo e receitas) → 125 (configurações e menus) → 126 (excluir conta)

## 🎨 Protótipo

- Perfil: `telas/Perfil.dc.html`
- Configurações: `telas/Configuracoes.dc.html`
- Escolher foto: `telas/Foto.dc.html`
- Segurança: `telas/SgCfg.dc.html`
- A janela da conta: `telas/Conta.dc.html`
- Definir senha: `telas/SgDef.dc.html`
- Só com o Google: `telas/SgSoG.dc.html`
- Entrevista, o que entra: `telas/EnCom1.dc.html`
- Ligar e desligar módulos: `telas/CaModulos.dc.html`
- Confirmar exclusão: `telas/Excluir.dc.html`
- Notificações: `telas/Notificacoes.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-FEAT-121 — Meu Perfil: identidade, dados pessoais e foto
- PULSO-FEAT-122 — Segurança: alterar senha e sessões ativas
- PULSO-FEAT-123 — Conta Google: conectar e desconectar
- PULSO-FEAT-124 — Modo de uso e receitas fixas
- PULSO-FEAT-125 — Configurações: preferências e integrações
- PULSO-FEAT-126 — Zona de perigo: excluir conta e dados
- PULSO-FEAT-127 — Configurações: notificações, privacidade e ajuda

## 📋 Resumo

### ✅ Concluído
- Tema claro/escuro (RF-076) e liga/desliga da gamificação (RF-078)

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Todo o restante
