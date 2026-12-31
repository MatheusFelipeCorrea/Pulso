---
card_id: "PULSO-TASK-577"
title: "Aplicativo: Aplicativo fase 2"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-249"
due_date: null
board_sync_at: null
categories:
  - "Mobile"
  - "Frontend"
---

# [TASK] Aplicativo: Aplicativo fase 2

> **Contexto:** Feature PULSO-FEAT-249 · Épico PULSO-EPIC-026 · aplicativo

## 🎨 Protótipo

- Pulso no celular: `telas/Celular.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

- Projeto novo em `Codigo/Pulso/mobile` (React Native com Expo)
- Reaproveitar a API, os tipos e as cores do site
- Usar as versões de celular do protótipo como tela final

## ✅ Critérios de Aceite

- [ ] O usuário deve poder lançar um gasto falando (RF-759)
- [ ] O aplicativo deve ler o QR code da nota fiscal e trazer os itens da compra (RF-760)
- [ ] O usuário deve poder simular uma compra ("Posso comprar?") e ver o impacto no mês (RF-761)
- [ ] O sistema deve avisar gasto fora do normal ou assinatura que ficou mais cara (RF-762)
- [ ] Funciona no Android com os dados de um usuário de teste
- [ ] Nenhum dado financeiro em log ou relatório de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
