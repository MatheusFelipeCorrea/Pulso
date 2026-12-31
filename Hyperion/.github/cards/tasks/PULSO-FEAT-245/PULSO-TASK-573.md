---
card_id: "PULSO-TASK-573"
title: "Aplicativo: Leitura de notificações de bancos e vales"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-245"
due_date: null
board_sync_at: null
categories:
  - "Mobile"
  - "Frontend"
---

# [TASK] Aplicativo: Leitura de notificações de bancos e vales

> **Contexto:** Feature PULSO-FEAT-245 · Épico PULSO-EPIC-026 · aplicativo

## 🎨 Protótipo

- Pulso no celular: `telas/Celular.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

- Projeto novo em `Codigo/Pulso/mobile` (React Native com Expo)
- Reaproveitar a API, os tipos e as cores do site
- Usar as versões de celular do protótipo como tela final

## ✅ Critérios de Aceite

- [ ] O usuário deve poder colar o texto de uma notificação no site para gerar um pendente (RF-750)
- [ ] O aplicativo deve guiar o usuário, passo a passo, na liberação das permissões (RF-730)
- [ ] O aplicativo deve ler apenas as notificações dos apps que o usuário escolher (RF-734)
- [ ] O usuário deve ligar cada app lido a uma conta, cartão ou vale (RF-740)
- [ ] O aplicativo deve reconhecer valor e tipo em notificações de qualquer banco ou vale (RF-735)
- [ ] Regras específicas por banco e vale devem poder ser atualizadas pelo servidor, sem novo APK (RF-736)
- [ ] Uma notificação não entendida deve virar pendente com o texto original, e o aplicativo deve aprender com a resposta (RF-737)
- [ ] O texto original da notificação deve ser guardado no lançamento (RF-741)
- [ ] A categoria dos pendentes deve aprender com os ajustes do usuário (RF-742)
- [ ] Avisos de apps diferentes com o mesmo valor e horário próximo devem virar um único pendente, priorizando o banco, guardando os dois textos e permitindo separar (RF-743)
- [ ] O aplicativo deve distinguir crédito, débito, VA, VR, parcelada, Pix recebido, pagamento de fatura e recarga de vale (RF-744)
- [ ] Saída de uma conta do usuário e entrada em outra, com o mesmo valor, deve ser tratada como transferência (RF-745)
- [ ] Um estorno deve ser ligado à compra original (RF-746)
- [ ] Compra recusada, propaganda e código de segurança devem ser ignorados, sem salvar nem enviar o conteúdo (RF-747)
- [ ] Um Pix recebido que bata com uma divisão ou dívida em aberto deve gerar a pergunta se é esse pagamento (RF-748)
- [ ] Quando a notificação informar o saldo do vale, o sistema deve compará-lo com o do Pulso (RF-749)
- [ ] Funciona no Android com os dados de um usuário de teste
- [ ] Nenhum dado financeiro em log ou relatório de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
