---
card_id: "PULSO-TASK-571"
title: "Aplicativo: Offline e sincronização"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-243"
due_date: null
board_sync_at: null
categories:
  - "Mobile"
  - "Frontend"
---

# [TASK] Aplicativo: Offline e sincronização

> **Contexto:** Feature PULSO-FEAT-243 · Épico PULSO-EPIC-026 · aplicativo

## 🎨 Protótipo

- Pulso no celular: `telas/Celular.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

- Projeto novo em `Codigo/Pulso/mobile` (React Native com Expo)
- Reaproveitar a API, os tipos e as cores do site
- Usar as versões de celular do protótipo como tela final

## ✅ Critérios de Aceite

- [ ] O aplicativo deve permitir consultar sem internet tudo o que já foi sincronizado (RF-764)
- [ ] O usuário deve poder lançar despesas e receitas sem internet, e editar ou apagar o que ainda não foi enviado (RF-765)
- [ ] Sem internet, o saldo deve considerar o que está na fila e mostrar a hora da última atualização (RF-766)
- [ ] A fila deve ser enviada quando a internet voltar, ou a pedido, sem gravar o mesmo lançamento duas vezes (RF-767)
- [ ] Um lançamento recusado pelo servidor não deve ser perdido e deve ficar marcado para correção (RF-768)
- [ ] Sessão vencida deve manter a fila, e outra pessoa no mesmo celular não deve ver os dados de quem saiu (RF-769)
- [ ] Um lançamento da fila com o mesmo valor e data de um já feito no site deve gerar a pergunta se é o mesmo (RF-770)
- [ ] O aplicativo deve avisar antes de sair da conta com lançamentos não enviados (RF-771)
- [ ] Funciona no Android com os dados de um usuário de teste
- [ ] Nenhum dado financeiro em log ou relatório de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
