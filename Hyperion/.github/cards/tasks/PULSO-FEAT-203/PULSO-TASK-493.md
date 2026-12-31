---
card_id: "PULSO-TASK-493"
title: "Tela: Conversão e experiência"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-203"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Conversão e experiência

> **Contexto:** Feature PULSO-FEAT-203 · Épico PULSO-EPIC-007 · site

## 🎨 Protótipo

- Cadastro com o perfil já marcado: `telas/HmPf.dc.html`
- Home: `telas/Home.dc.html`
- Cadastro com perfil (celular): `telas/CelHmPf.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/Homepage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/homepage/` (EXISTENTE — MODIFICAR)

**O que fazer**

- O comparativo não cita concorrentes pelo nome; a página não carrega o código da área logada
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Exemplos por perfil (RF-504)
- [ ] Botão fixo no celular (RF-505)
- [ ] Acessibilidade (RF-506)
- [ ] Carregamento rápido (RF-507)
- [ ] Google na página (RF-508)
- [ ] Comparativo (RF-509)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-320 — Homepage no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
