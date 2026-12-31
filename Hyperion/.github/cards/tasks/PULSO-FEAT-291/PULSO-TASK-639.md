---
card_id: "PULSO-TASK-639"
title: "Tela: Lixeira de 30 dias"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-291"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Lixeira de 30 dias

> **Contexto:** Feature PULSO-FEAT-291 · Épico PULSO-EPIC-031 · site

## 🎨 Protótipo

- No `Pulso.dc.html`, abrir pelo menu: Fechar o mês (no Início), E se? e Lixeira (em Configurações)
- Código das telas: `telas/Novos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TrashPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/trash/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/trashService.js` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/config/appRoutes.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/config/sidebarNavigation.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Barra mostra quantos dias faltam; "Trazer de volta" desfaz tudo que a exclusão mudou
- Montar com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] O que o usuário apagar deve ficar 30 dias na lixeira antes de sumir (RF-882)
- [ ] O usuário deve poder trazer de volta um item, com os vínculos e o saldo de antes (RF-883)
- [ ] O usuário deve poder esvaziar a lixeira, com confirmação (RF-884)
- [ ] Itens na lixeira não devem contar em nenhum total (RF-885)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-638 — API: Lixeira de 30 dias
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
