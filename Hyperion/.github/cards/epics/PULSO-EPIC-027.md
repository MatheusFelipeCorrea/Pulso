---
card_id: "PULSO-EPIC-027"
title: "Onboarding e primeiros passos"
status: "Backlog"
type: "Epic"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
---

# [EPIC] Onboarding e primeiros passos

> **Contexto:** Entrevista de entrada que configura o Pulso para a pessoa (renda, vales, saldos, contas e preferências), mais itens que atravessam o produto.

**Refs:** RF-151–154 · RF-779–819

## 📏 Decisões

- Parte essencial no primeiro acesso; o resto em "Complete seu Pulso", que some ao terminar.
- Renda pelo valor líquido, podendo vir em várias datas.
- Vale único dividido por porcentagem, alterável nas configurações.
- A pessoa escolhe quando o mês começa; o padrão é o dia 1.
- Saldos podem ser digitados, importados ou os dois.
- O motivo de uso muda destaques e a lista de pendências.
- "O que mudou" aparece uma vez por pessoa a cada atualização com novidades.

**Propostas a confirmar:** no "O que mudou", não aparecer para conta nova nem sobre o onboarding, e juntar as atualizações não vistas (RF-817).

## 🎨 Protótipo

- Primeiro acesso: `telas/Comecar.dc.html`
- Entrevista, o que entra: `telas/EnCom1.dc.html`
- Entrevista, esse é o seu mês: `telas/EnCom2.dc.html`
- Configurações: `telas/Configuracoes.dc.html`
- Importar extrato: `telas/Extrato.dc.html`
- O primeiro dia: `telas/EnCom3.dc.html`
- Complete seu Pulso, as contas: `telas/DbNovo.dc.html`
- Os 4 passos prontos: `telas/DbTopo.dc.html`
- Ligar e desligar módulos: `telas/CaModulos.dc.html`
- Google, o aceite dos termos: `telas/EnGoogle.dc.html`
- Termos: `telas/Termos.dc.html`
- O que mudou, pra quem já usa: `telas/EnComN.dc.html`
- Sem internet, erro e vazio: `telas/Estados.dc.html`
- Carregando: `telas/Carregando.dc.html`
- Os primeiros passos: `telas/PrimeiraVez.dc.html`
- Pulso, dê play aqui: `telas/Pulso.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Quem já usa não perde configurações
- O extrato e o saldo digitado nunca somam duas vezes

## 🔗 Sub-issues

- PULSO-FEAT-250
- PULSO-FEAT-251
- PULSO-FEAT-252
- PULSO-FEAT-253
- PULSO-FEAT-254
- PULSO-FEAT-255
- PULSO-FEAT-256

## 📋 Resumo

### ✅ Concluído
- Configuração de receitas, modo de uso e tema já existem nas configurações

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Primeiro FEAT-251 (dia útil, renda em partes e vale dividido), depois 250 e 252
- FEAT-254 antes de abrir o app para outras pessoas
