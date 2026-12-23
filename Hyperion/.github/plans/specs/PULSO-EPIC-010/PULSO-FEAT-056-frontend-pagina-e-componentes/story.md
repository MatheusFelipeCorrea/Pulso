# Frontend — página e componentes

- **Card:** PULSO-FEAT-056 · **Épico:** PULSO-EPIC-010 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-133, RF-134, RF-135, RF-136, RF-137, RF-138

## User Story
Como usuário do Pulso, quero uma tela de Planejamento de Compra com meus itens desejados, simulações, resumo e ações de comprar/vincular meta, para planejar compras sem sair do app.

## Critérios de Aceite (alto nível)
- [x] Rota autenticada `/purchase-planning` (dentro de `ProtectedRoute`) com item "Planejamento de Compra" na sidebar
- [x] Cards de itens com prioridade, valor, sobra, meses para comprar, simulações de parcelas com ícone por nível e meta vinculada
- [x] Sidebar com resumo, donut por categoria e dicas inteligentes
- [x] Modais: formulário do item (com gauge de comprometimento e imagem), vincular meta, histórico, confirmação de compra e exclusão
- [x] Client `purchasePlanningService.js` e estilos `purchase-planning.css`
- [ ] Alerta global quando o impacto médio > 30%: o código exibe o alerta a partir de > 20%
- [ ] "Gauge de comprometimento" nos cards: o gauge existe só no formulário; o card mostra linhas de simulação com ícone
- [ ] Desvincular meta pela UI: a página tem `handleDesvincular`, mas nenhum componente o aciona

## Fora de Escopo
- Edição de categoria do item pela UI (o formulário não envia `categoria`)
- Paginação do histórico de comprados
