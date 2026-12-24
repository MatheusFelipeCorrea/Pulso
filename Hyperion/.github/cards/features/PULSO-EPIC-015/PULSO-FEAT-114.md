---
card_id: "PULSO-FEAT-114"
title: "Simulação de compra e atalhos por perfil"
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

# [FEATURE] Simulação de compra e atalhos por perfil

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-015. O usuário pergunta "dá pra comprar isso?" e o chat responde com contas reais; os atalhos de pergunta mudam conforme o perfil da pessoa.

**Refs:** RF-220 · RF-221 · RN-088 · RN-091 · RN-185

## 📝 Descrição

Como usuário, eu quero simular uma compra parcelada pelo chat e ver atalhos de pergunta que combinam comigo, para decidir rápido sem abrir o planejamento de compra.

## ✅ Critérios de Aceite

### Cenário 1 — Simular compra parcelada
**Dado** "dá pra parcelar um notebook de 4.800 em 10x?",  
**Quando** o usuário envia a mensagem,  
**Então** o chat devolve um card com parcela, total, quanto a parcela pesa na sobra mensal e na renda, o comprometimento total de parcelas (alerta acima de 30%, RN-091) e um veredito **Cabe / Apertado / Não cabe**.  
**E** todos os números vêm do servidor; a IA só escreve a explicação (RN-185).

### Cenário 2 — Compra à vista
**Dado** "e se eu comprar uma TV de 3.000 à vista?",  
**Então** o card mostra o impacto no saldo e em quantos meses a sobra média cobriria o valor.

### Cenário 3 — Dados insuficientes
**Dado** que o usuário não tem renda nem histórico de 3 meses,  
**Então** o chat explica o que falta e não inventa veredito.

### Cenário 4 — Atalhos por perfil
**Quando** o usuário abre o chat,  
**Então** vê até 6 atalhos escolhidos pelo perfil: quem usa VA/VR vê "Quanto tenho de VA?", quem tem metas vê "Como estão minhas metas?", quem tem orçamento perto do limite vê "Como está meu orçamento?", quem deve vê "Quanto devo?". Clicar envia a mensagem como se o usuário a tivesse escrito.

## 🔗 Sub-issues

- PULSO-TASK-278
- PULSO-TASK-279

## 📋 Resumo

### ✅ Concluído
- Simulação de compra com números do servidor e atalhos por perfil
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-015/`

### ⏳ Pendente
- Nada
