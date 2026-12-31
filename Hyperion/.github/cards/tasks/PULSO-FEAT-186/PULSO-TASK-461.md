---
card_id: "PULSO-TASK-461"
title: "Tela: Ajustes de saldo e lançamentos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-186"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes de saldo e lançamentos

> **Contexto:** Feature PULSO-FEAT-186 · Épico PULSO-EPIC-025 · site

## 🎨 Protótipo

- Acertar saldo: `telas/VtAju.dc.html`
- Vale Transporte: `telas/ValeTransporte.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TransportVoucherPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/transport/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/transportService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Data passada valida o saldo daquele mês (RF-433)
- [ ] Venda e receita ligadas (RF-434)
- [ ] Acúmulo da sobra opcional (RF-435)
- [ ] Editar e excluir usos e vendas, recalculando o saldo (RF-436)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-460 — API: Ajustes de saldo e lançamentos
- PULSO-TASK-328 — Vale Transporte no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
