---
card_id: "PULSO-TASK-463"
title: "Tela: Uso sem esforço"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-187"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Uso sem esforço

> **Contexto:** Feature PULSO-FEAT-187 · Épico PULSO-EPIC-025 · site

## 🎨 Protótipo

- Na sexta, a pergunta: `telas/VtSexta.dc.html`
- Minha rotina: `telas/VtRot.dc.html`
- Confirmar a semana: `telas/VtSem.dc.html`
- Sem rotina, home office: `telas/VtCasa.dc.html`
- Usei passagem: `telas/VtUso.dc.html`
- A passagem mudou: `telas/VtTar.dc.html`
- Confirmar a semana (celular): `telas/CelVtSem.dc.html`
- Minha rotina (celular): `telas/CelVtRot.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/TransportVoucherPage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/transport/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/transportService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Na sexta o Pulsinho pergunta da semana inteira de uma vez
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Rotina de uso a confirmar (RF-437)
- [ ] Folgas, feriados e home office (RF-441)
- [ ] Tarifa a partir de uma data (RF-446)
- [ ] Um toque (RF-447)
- [ ] Pelo chat (RF-448)
- [ ] Aviso e confirmação da recarga (RF-449)
- [ ] Confirmar o uso é opcional
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-462 — API: Uso sem esforço
- PULSO-TASK-328 — Vale Transporte no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
