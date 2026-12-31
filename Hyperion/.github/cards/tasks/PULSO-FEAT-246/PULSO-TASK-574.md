---
card_id: "PULSO-TASK-574"
title: "Aplicativo: Pendentes e avisos"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-246"
due_date: null
board_sync_at: null
categories:
  - "Mobile"
  - "Frontend"
---

# [TASK] Aplicativo: Pendentes e avisos

> **Contexto:** Feature PULSO-FEAT-246 · Épico PULSO-EPIC-026 · aplicativo

## 🎨 Protótipo

- Pulso no celular: `telas/Celular.dc.html`
- Notificações (celular): `telas/CelNotificacoes.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

- Projeto novo em `Codigo/Pulso/mobile` (React Native com Expo)
- Reaproveitar a API, os tipos e as cores do site
- Usar as versões de celular do protótipo como tela final

## ✅ Critérios de Aceite

- [ ] A notificação lida deve virar um pendente, que só altera o saldo depois de confirmado, com o saldo "com pendentes" exibido à parte (RF-738)
- [ ] O usuário deve ser avisado na hora, com Confirmar e Editar, podendo trocar para um resumo no fim do dia (RF-739)
- [ ] O usuário deve poder dividir uma compra direto do pendente (RF-751)
- [ ] O usuário deve poder marcar um pendente como gasto de grupo, viagem ou veículo (RF-752)
- [ ] O usuário deve poder anexar foto e anotação a um pendente (RF-753)
- [ ] O aplicativo deve avisar quando a leitura de notificações parar (RF-755)
- [ ] O usuário deve poder ver o que foi lido, juntado e ignorado (RF-756)
- [ ] O usuário deve poder pausar a leitura (RF-757)
- [ ] Pendentes parados devem gerar lembrete e nunca ser apagados sozinhos (RF-758)
- [ ] O sistema deve enviar notificações push no aplicativo para eventos financeiros relevantes (fatura a vencer, meta atingida, orçamento estourado, VA/VR/VT acabando) (RF-183)
- [ ] O sistema deve permitir ao usuário gerenciar quais tipos de notificação push deseja receber (RF-184)
- [ ] O aplicativo deve avisar faturas e contas vencendo mesmo sem internet (RF-777)
- [ ] As notificações do Pulso devem respeitar o "ocultar valores" e um horário de silêncio (RF-778)
- [ ] Funciona no Android com os dados de um usuário de teste
- [ ] Nenhum dado financeiro em log ou relatório de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
