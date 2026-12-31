---
card_id: "PULSO-TASK-575"
title: "Aplicativo: Praticidade e distribuição"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-247"
due_date: null
board_sync_at: null
categories:
  - "Mobile"
  - "Frontend"
---

# [TASK] Aplicativo: Praticidade e distribuição

> **Contexto:** Feature PULSO-FEAT-247 · Épico PULSO-EPIC-026 · aplicativo

## 🎨 Protótipo

- Home (celular): `telas/CelHome.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

- Projeto novo em `Codigo/Pulso/mobile` (React Native com Expo)
- Reaproveitar a API, os tipos e as cores do site
- Usar as versões de celular do protótipo como tela final

## ✅ Critérios de Aceite

- [ ] A homepage deve oferecer o download do APK Android, única forma de distribuição, com versão e instruções de instalação (RF-203)
- [ ] Segurar o ícone do aplicativo deve oferecer o atalho "Lançar gasto" (RF-725)
- [ ] O aplicativo deve oferecer um widget com o saldo e um botão de lançar (RF-726)
- [ ] O aplicativo deve oferecer um botão nos atalhos rápidos do Android (RF-727)
- [ ] Mudanças que não mexem na parte nativa devem chegar sem instalar outro APK (RF-731)
- [ ] O usuário deve poder compartilhar um comprovante do app do banco para o Pulso (RF-754)
- [ ] Sem lojas: Android por APK na homepage; o iOS depende de decidir a forma de distribuir
- [ ] No computador o Pulso é só o site, sem programa para instalar
- [ ] Funciona no Android com os dados de um usuário de teste
- [ ] Nenhum dado financeiro em log ou relatório de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
