---
card_id: "PULSO-TASK-278"
title: "API: simulação de compra e atalhos por perfil"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-FEAT-114"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
---

# [TASK] API: simulação de compra e atalhos por perfil

> **Contexto:** Sprint-10 · Feature PULSO-FEAT-114.

## 🛠️ Implementação

| Arquivo | Situação | Função |
|---------|----------|--------|
| `api/src/services/chatbot/purchaseSimulationService.js` | NOVO — CRIAR | Cálculo puro: parcela (com juros mensais opcionais; padrão sem juros), total, % da sobra e da renda, comprometimento, meses para juntar, veredito |
| `api/src/services/chatbot/chatShortcutService.js` | NOVO — CRIAR | Catálogo fixo de atalhos e regras de relevância por perfil; devolve até 6 `{ id, rotulo, mensagem }` |
| `api/src/routes/chatbotRoutes.js` | MODIFICAR | `GET /api/chatbot/atalhos` |

- Sobra mensal = média dos últimos 3 meses (RN-088); alerta de comprometimento acima de 30% da renda (RN-091)
- Veredito: **Não cabe** se a sobra for ≤ 0 ou a parcela passar da sobra; **Apertado** se a parcela passar de 70% da sobra ou o comprometimento passar de 30%; senão **Cabe**
- Valor, parcelas e juros saem da frase (parser local, com a IA como apoio); valores inválidos geram pergunta de volta
- Atalhos nunca incluem dados pessoais no texto: são rótulos fixos do catálogo

## ✅ Critérios de Aceite

- Testes da conta (à vista, parcelado, com juros, sobra negativa, sem histórico) e do catálogo de atalhos por perfil

## 📋 Resumo

### ✅ Concluído
- Implementada e testada na Sprint-10 (PR #672)

### ⏳ Pendente
- Nada
