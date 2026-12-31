---
card_id: "PULSO-TASK-501"
title: "Tela: Dinheiro do grupo"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-207"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Dinheiro do grupo

> **Contexto:** Feature PULSO-FEAT-207 · Épico PULSO-EPIC-008 · site

## 🎨 Protótipo

- Dinheiro, com o que espera você: `telas/GpDin.dc.html`
- Meta, e onde o dinheiro fica: `telas/GpMt.dc.html`
- Como dividem: `telas/GpPw.dc.html`
- Dinheiro (celular): `telas/CelGpD.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GroupsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/GroupDetailPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/groups/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/grupoService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Aporte sai do saldo (RF-529)
- [ ] Quanto guardar por mês (RF-531)
- [ ] Acerto de contas (RF-532)
- [ ] Lembrete privado (RF-538)
- [ ] Tesoureiro (RF-541)
- [ ] Confirmar recebimento (RF-542)
- [ ] Simular desistência (RF-543)
- [ ] Dados pessoais nunca aparecem para o grupo
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-500 — API: Dinheiro do grupo
- PULSO-TASK-336 — Grupos e página do grupo no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
