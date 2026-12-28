---
card_id: "PULSO-FEAT-113"
title: "Lançamentos múltiplos, desfazer e ações pelo chat"
status: "Done"
type: "Feature"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-015"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Inteligência Artificial"
  - "Regra de Negócio"
---

# [FEATURE] Lançamentos múltiplos, desfazer e ações pelo chat

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-015. Amplia o lançamento rápido (PULSO-FEAT-109): várias transações numa frase só, desfazer o último lançamento e três ações novas (aporte em meta, lembrete e consulta de dívida).

**Refs:** RF-218 · RF-219 · RN-180 · RN-183

## 📝 Descrição

Como usuário, eu quero lançar vários gastos de uma vez, desfazer um lançamento errado e registrar aportes e lembretes pelo chat, para resolver o dia a dia em uma conversa só.

## ✅ Critérios de Aceite

### Cenário 1 — Vários lançamentos numa frase
**Dado** "gastei 30 no mercado e 12 de uber ontem",  
**Quando** o usuário envia a mensagem,  
**Então** o chat devolve **uma prévia por transação** (até 5) e os botões "Confirmar todos" e "Confirmar" individual; nada é gravado antes (RN-180).

### Cenário 2 — Desfazer o último lançamento
**Dado** que o usuário confirmou lançamentos pelo chat há menos de 24 h,  
**Quando** clica em "Desfazer" ou escreve "desfaz o último",  
**Então** as transações daquele lote são excluídas pelo mesmo serviço da tela de Transações e a mensagem fica marcada como desfeita.  
**E** transações que não nasceram no chat nunca são afetadas.

### Cenário 3 — Aporte em meta
**Dado** "guardei 200 na meta Viagem",  
**Quando** existe uma única meta ativa com esse nome,  
**Então** o chat mostra a prévia do aporte e só registra ao Confirmar. Com duas metas parecidas, o chat pergunta qual (RN-183).

### Cenário 4 — Lembrete
**Dado** "me lembra de pagar a internet dia 10, R$ 120",  
**Então** o chat mostra a prévia (título, data, valor) e cria o lembrete ao Confirmar.

### Cenário 5 — Consulta de dívida
**Dado** "quanto eu devo pro João?",  
**Então** o chat responde com os valores das dívidas pessoais **do próprio usuário**, sem confirmação (é só leitura).

### Segurança
- Meta, categoria e recurso são resolvidos no servidor pelo nome, entre os dados do próprio usuário; ids vindos da mensagem ou da IA são ignorados (RN-183).

## 🔗 Sub-issues

- PULSO-TASK-276
- PULSO-TASK-277

## 📋 Resumo

### ✅ Concluído
- Lançamentos múltiplos (até 5), desfazer o último lote em 24 h e ações de aporte, lembrete e dívida
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-015/`

### ⏳ Pendente
- Nada
