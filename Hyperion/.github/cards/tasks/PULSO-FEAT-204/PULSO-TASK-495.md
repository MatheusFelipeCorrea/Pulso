---
card_id: "PULSO-TASK-495"
title: "Tela: Crescimento (fase 2)"
status: "Backlog"
type: "Task"
priority: "Low"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-204"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Crescimento (fase 2)

> **Contexto:** Feature PULSO-FEAT-204 · Épico PULSO-EPIC-007 · site

## 🎨 Protótipo

- Demonstração, sem criar conta: `telas/HmDm.dc.html`
- Acordando o sistema: `telas/HmSi.dc.html`
- Voltou: `telas/HmSi2.dc.html`
- Fora do ar: `telas/HmSi3.dc.html`
- Sem internet: `telas/HmSi4.dc.html`
- Convite da casa: `telas/HmCv.dc.html`
- Convite do grupo: `telas/HmCv2.dc.html`
- Convite vencido: `telas/HmCv3.dc.html`
- Demonstração (celular): `telas/CelHmDm.dc.html`
- Acordando (celular): `telas/CelHmSi.dc.html`
- Convite (celular): `telas/CelHmCv.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/Homepage.jsx` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/web/src/components/features/homepage/` (EXISTENTE — MODIFICAR)

**O que fazer**

- Telas de sistema acordando, fora do ar e sem internet
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Demonstração (RF-510)
- [ ] Simulador (RF-511)
- [ ] Instalar pelo navegador (RF-512)
- [ ] Novidades (RF-513)
- [ ] Depoimentos reais (RF-514)
- [ ] Métricas anônimas (RF-515)
- [ ] Página de convite (RF-516)
- [ ] Artigos (RF-517)
- [ ] Calculadoras (RF-518)
- [ ] Status do sistema (RF-519)
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-494 — API: Crescimento (fase 2)
- PULSO-TASK-320 — Homepage no visual novo

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
