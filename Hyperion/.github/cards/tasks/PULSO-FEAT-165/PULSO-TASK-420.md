---
card_id: "PULSO-TASK-420"
title: "Tela: Dinheiro guardado e uso do valor"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-165"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Dinheiro guardado e uso do valor

> **Contexto:** Feature PULSO-FEAT-165 · Épico PULSO-EPIC-004 · site

## 🎨 Protótipo

- Guardar dinheiro: `telas/Guardar.dc.html`
- Tirar, com motivo: `telas/MtTirar.dc.html`
- Usar o dinheiro: `telas/MtUsar.dc.html`
- Excluir com dinheiro dentro: `telas/MtExcl.dc.html`
- Meta pronta pra usar: `telas/MtPronta.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/GoalsPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/goals/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/metaService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Excluir meta pergunta o destino do guardado e mostra o efeito no saldo (RF-373)
- [ ] Só o que saiu do disponível pode ser devolvido; o "já estava guardado" não soma ao saldo
- [ ] Aporte sai do disponível e vira guardado; opção "já estava guardado" (RF-353)
- [ ] Aportes antigos ficam como já guardados
- [ ] Retirada com motivo, sem apagar histórico (RF-355)
- [ ] Transferência entre metas (RF-365)
- [ ] Registrar a despesa a partir do guardado ao realizar o objetivo (RF-366)
- [ ] A Poupança fica separada das metas, porque não é uma meta
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-419 — API: Dinheiro guardado e uso do valor
- PULSO-TASK-331 — Metas no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
