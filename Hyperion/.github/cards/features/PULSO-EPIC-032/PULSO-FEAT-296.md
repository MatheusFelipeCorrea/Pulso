---
card_id: "PULSO-FEAT-296"
title: "Negócio: caixa, MEI, estoque e datas"
status: "Backlog"
type: "Feature"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-EPIC-032"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [FEATURE] Negócio: caixa, MEI, estoque e datas

> **Contexto:** Épico PULSO-EPIC-032 · nasceu no protótipo, aprovado em 30/12/2026 · RF-906 a RF-912

## ✅ Critérios de aceite

- [ ] O usuário deve poder separar o caixa do negócio do próprio dinheiro e se pagar (RF-906)
- [ ] O sistema deve acompanhar o total vendido no ano contra o limite do MEI (RF-907)
- [ ] O usuário deve poder ligar o lembrete do boleto do MEI, com valor informado (RF-908)
- [ ] O sistema deve mostrar o que rende mais e menos por hora (RF-909)
- [ ] O usuário deve poder controlar o estoque e mandar o que falta para a lista do Mercado (RF-910)
- [ ] O sistema deve lembrar de datas boas para vender, com as vendas do ano anterior (RF-911)
- [ ] O sistema deve comparar a renda extra com o pacote completo do trabalho (RF-912)

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Renda extra (ligar em Configurações, "O que você usa")
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-TASK-648 — API: Negócio: caixa, MEI, estoque e datas
- PULSO-TASK-649 — Tela: Negócio: caixa, MEI, estoque e datas

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
