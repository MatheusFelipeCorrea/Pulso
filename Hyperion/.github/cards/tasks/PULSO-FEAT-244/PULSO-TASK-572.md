---
card_id: "PULSO-TASK-572"
title: "Aplicativo: Segurança no celular"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-244"
due_date: null
board_sync_at: null
categories:
  - "Mobile"
  - "Frontend"
---

# [TASK] Aplicativo: Segurança no celular

> **Contexto:** Feature PULSO-FEAT-244 · Épico PULSO-EPIC-026 · aplicativo

## 🎨 Protótipo

- Destravar com a digital (celular): `telas/CelBio.dc.html`
- Código das duas etapas (celular): `telas/CelCod.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

- Projeto novo em `Codigo/Pulso/mobile` (React Native com Expo)
- Reaproveitar a API, os tipos e as cores do site
- Usar as versões de celular do protótipo como tela final

## ✅ Critérios de Aceite

- [ ] O aplicativo Android deve permitir destravar a sessão com a biometria do aparelho, mantendo senha ou Google como alternativa (RF-313)
- [ ] O aplicativo deve pedir a digital depois de alguns minutos sem uso, podendo ser desligado (RF-773)
- [ ] Os dados guardados no celular devem ser criptografados e apagados ao sair da conta (RF-772)
- [ ] Na tela bloqueada, o aviso de compra não deve mostrar o valor, salvo se o usuário permitir (RF-774)
- [ ] Os valores não devem aparecer na tela de aplicativos recentes (RF-775)
- [ ] O usuário deve poder desconectar o celular pelo site, removendo o acesso e os dados na próxima conexão (RF-776)
- [ ] Funciona no Android com os dados de um usuário de teste
- [ ] Nenhum dado financeiro em log ou relatório de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
