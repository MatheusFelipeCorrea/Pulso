---
card_id: "PULSO-TASK-276"
title: "API: lote de lançamentos, desfazer e ações do chat"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-113"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Inteligência Artificial"
  - "Regra de Negócio"
---

# [TASK] API: lote de lançamentos, desfazer e ações do chat

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-113.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `api/src/services/chatbot/quickAddParser.js` | MODIFICAR | Parser local passa a quebrar a frase em até 5 itens (separadores "e", vírgula, ";") |
| `api/src/services/chatbot/quickAddService.js` | MODIFICAR | Prévias em lote guardadas em `metadados` da mensagem; confirmar um ou todos; `desfazerUltimoLote` |
| `api/src/services/chatbot/chatActionService.js` | NOVO — CRIAR | `prepararAporte`, `prepararLembrete`, `consultarDividas` (resolve meta/dívida por nome só entre os dados do usuário) |
| `api/src/services/chatbot/chatbotService.js` | MODIFICAR | Novos tipos de resposta: `lancamentos`, `aporte`, `lembrete`, `consulta` |
| `api/src/routes/chatbotRoutes.js` | MODIFICAR | `POST /lancamentos` aceita `{ conversaId, mensagemId, previaIds }`; novas `POST /acoes/confirmar` e `POST /lancamentos/desfazer` |

- A confirmação nunca recebe valores do cliente: usa a prévia guardada no servidor (impede adulterar o valor)
- Aporte usa o mesmo serviço da tela de Metas; lembrete, o mesmo da tela de Lembretes; exclusão, o mesmo de Transações (XP e notificações iguais)
- Desfazer: só o último lote **criado pelo chat**, do próprio usuário, em até 24 h e ainda não desfeito
- Ambiguidade de nome de meta ou dívida → resposta pedindo para escolher (nunca chuta)

## ✅ Critérios de Aceite

- Testes: lote de 1 a 5 itens, 6º item ignorado com aviso, desfazer (sucesso, expirado, já desfeito, transação de outra origem), aporte com meta única/ambígua/inexistente, lembrete, consulta de dívida isolada por usuário

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
