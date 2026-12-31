---
card_id: "PULSO-TASK-570"
title: "Aplicativo: Base do aplicativo"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-242"
due_date: null
board_sync_at: null
categories:
  - "Mobile"
  - "Frontend"
---

# [TASK] Aplicativo: Base do aplicativo

> **Contexto:** Feature PULSO-FEAT-242 · Épico PULSO-EPIC-026 · aplicativo

## 🎨 Protótipo

- Pulso no celular: `telas/Celular.dc.html`
- Entrar (celular): `telas/CelEntrar.dc.html`
- Menu aberto (celular): `telas/CelMenu.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

- Projeto novo em `Codigo/Pulso/mobile` (React Native com Expo)
- Reaproveitar a API, os tipos e as cores do site
- Usar as versões de celular do protótipo como tela final

## ✅ Critérios de Aceite

- [ ] O sistema deve contar com um aplicativo Android em React Native (Expo), reutilizando a API e o banco existentes (RF-201)
- [ ] API devolve o token ao app, não só em cookie
- [ ] O aplicativo mobile deve permitir login com Google de forma nativa (ID token) (RF-202)
- [ ] A API deve validar ID tokens do Google emitidos para os clientes mobile (Android) e iniciar a sessão do usuário (GOOGLE_MOBILE_CLIENT_IDS) (RF-204)
- [ ] A tela inicial do aplicativo deve mostrar o dashboard completo, com o saldo no topo (RF-723)
- [ ] O aplicativo deve ter barra inferior com Início, Transações, lançar (+), Pendentes e Mais (RF-724)
- [ ] O aplicativo deve abrir mostrando os últimos dados e permitir puxar para atualizar (RF-728)
- [ ] O tema do aplicativo deve seguir o do celular (RF-729)
- [ ] O aplicativo deve avisar quando houver versão nova e exigir a atualização quando a instalada não for mais compatível (RF-732)
- [ ] O aplicativo deve registrar erros sem incluir dados financeiros (RF-733)
- [ ] Funciona no Android com os dados de um usuário de teste
- [ ] Nenhum dado financeiro em log ou relatório de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
