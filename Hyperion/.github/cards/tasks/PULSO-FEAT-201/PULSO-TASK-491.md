---
card_id: "PULSO-TASK-491"
title: "Tela: Ajustes e contato"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-201"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Ajustes e contato

> **Contexto:** Feature PULSO-FEAT-201 · Épico PULSO-EPIC-007 · site

## 🎨 Protótipo

- O formulário de contato: `telas/Contato.dc.html`
- Mensagem enviada: `telas/HmCtOk.dc.html`
- Não deu pra mandar: `telas/HmCtEr.dc.html`
- 3 por hora: `telas/HmCtLi.dc.html`
- Prévia no Google e no WhatsApp: `telas/Previa.dc.html`
- Termos: `telas/Termos.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/Homepage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/homepage/` (EXISTENTE — MODIFICAR)

**O que fazer**

- Tirar a rota /design-system do site publicado
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Remover o link do design system (RF-494)
- [ ] Ajustar textos que prometem demais (RF-495)
- [ ] Selo "Em breve" no app (RF-496)
- [ ] Idioma, descrição e imagem de compartilhamento (RF-497)
- [ ] Atualizar a Política de Privacidade (RF-498)
- [ ] Formulário de contato, também na Ajuda e na tela de VT (RF-499)
- [ ] Apagar os arquivos vazios da homepage antiga
- [ ] Os textos dos termos passam por revisão jurídica antes de publicar
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-490 — API: Ajustes e contato
- PULSO-TASK-320 — Homepage no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
