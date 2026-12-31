---
card_id: "PULSO-TASK-561"
title: "Tela: Ajustes da importação"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-237"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes da importação

> **Contexto:** Feature PULSO-FEAT-237 · Épico PULSO-EPIC-002 · site

## 🎨 Protótipo

- Confere antes de entrar: `telas/ImCon.dc.html`
- Antes de ler o PDF: `telas/ImIa.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/components/features/dashboard/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/services/importService.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Usuário decide a duplicada (RF-695)
- [ ] Transferência no OFX (RF-697)
- [ ] Acentos preservados (RF-698)
- [ ] Valores sem centavos (RF-699)
- [ ] Arquivos grandes (RF-700)
- [ ] Débito e crédito (RF-702)
- [ ] Aviso antes da IA (RF-703)
- [ ] Mostrar linhas não entendidas (RF-704)
- [ ] Há um aviso antes do primeiro PDF enviado à IA
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-560 — API: Ajustes da importação
- PULSO-TASK-325 — Categorias e importar extrato no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
