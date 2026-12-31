---
card_id: "PULSO-TASK-490"
title: "API: Ajustes e contato"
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
  - "Backend"
---

# [TASK] API: Ajustes e contato

> **Contexto:** Feature PULSO-FEAT-201 · Épico PULSO-EPIC-007 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/app.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- O email de destino fica só na configuração da API, nunca no site; o email da pessoa vira endereço de resposta; limite de 3 mensagens por hora
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] A homepage não deve ter link para telas internas de desenvolvimento (RF-494)
- [ ] Os textos da homepage devem prometer apenas o que o produto entrega (RF-495)
- [ ] A seção do app deve indicar "Em breve" enquanto não houver app publicado (RF-496)
- [ ] A página deve se declarar em português e ter descrição e imagem de compartilhamento (RF-497)
- [ ] A Política de Privacidade deve listar todos os parceiros usados (RF-498)
- [ ] O usuário e o visitante devem poder enviar mensagem por um formulário de contato, sem expor o email de destino (RF-499)
- [ ] Apagar os arquivos vazios da homepage antiga
- [ ] Os textos dos termos passam por revisão jurídica antes de publicar
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
