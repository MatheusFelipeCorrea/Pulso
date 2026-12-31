---
card_id: "PULSO-TASK-344"
title: "Tirar o visual antigo"
status: "Done"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-267"
due_date: null
board_sync_at: null
categories:
  - "Refatoração"
  - "Débito Técnico"
---

# [TASK] Tirar o visual antigo

> **Contexto:** Feature PULSO-FEAT-267 · Épico PULSO-EPIC-028 · site

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/styles/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/design-system/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/pages/DesignSystemDemo.jsx` (EXISTENTE — MODIFICAR)

**O que fazer**

- Apagar CSS, componentes e páginas que ninguém usa mais, inclusive arquivos vazios da homepage antiga
- Remover a rota /design-system do site publicado

## ✅ Critérios de Aceite

- [x] O build e os testes passam
- [x] Nenhum import sem uso

## 🔗 Depende de

- Todas as telas do épico PULSO-EPIC-028

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026
- Componentes, estilos e testes sem uso apagados; /design-system só na máquina de quem desenvolve

### ⏳ Pendente
- Nada
