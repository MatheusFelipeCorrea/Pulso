---
card_id: "PULSO-TASK-563"
title: "Tela: Confiança na importação"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-238"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Confiança na importação

> **Contexto:** Feature PULSO-FEAT-238 · Épico PULSO-EPIC-002 · site

## 🎨 Protótipo

- Confere antes de entrar: `telas/ImCon.dc.html`
- Resumo e desfazer: `telas/ImFim.dc.html`
- Importações feitas: `telas/ImFei.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/components/features/dashboard/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/importService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Conciliar (RF-696)
- [ ] Histórico e desfazer (RF-701)
- [ ] Transferências e fatura (RF-705)
- [ ] Conferir o saldo (RF-714)
- [ ] Nada é gravado sem a confirmação do usuário
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-562 — API: Confiança na importação
- PULSO-TASK-325 — Categorias e importar extrato no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
