# Calendário financeiro — visão mês e dia

- **Card:** PULSO-FEAT-032 · **Épico:** PULSO-EPIC-006 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RN-100 · RF-058b

## User Story
Como usuário do Pulso, quero ver num calendário mensal minhas receitas, despesas, lembretes e recebimentos fixos, e o detalhe de cada dia, para planejar o mês.

## Critérios de Aceite (alto nível)
- [x] `GET /api/calendario/mes?mes=YYYY-MM` (mês atual se omitido) retorna `mes`, `resumo` (receitas, despesas, saldo, total de transações), variações vs mês anterior, `dias`, `proximosVencimentos` e `recebimentosFixos`.
- [x] Marcadores por dia: `temReceita`, `temDespesa`, `temLembrete`, `temRecebimentoFixo` (com somas e contagem de lembretes).
- [x] Transferências não contam como despesa nos marcadores nem nos totais do dia.
- [x] `GET /api/calendario/dia?data=YYYY-MM-DD` retorna transações mapeadas, lembretes com `diasAteVencimento`, `totais` e `recebimentosFixos` do dia.
- [x] Ao carregar o mês, importa alterações do Google se conectado; falha na importação não bloqueia a resposta.
- [ ] RN-100 "somente lembretes futuros": o mês exibe todos os lembretes do período (vencidos e pagos inclusive) e `proximosVencimentos` inclui não pagos já vencidos.

## Fora de Escopo
- Renderização da grade e dos painéis (PULSO-FEAT-034).
- CRUD de lembretes (PULSO-FEAT-030) e sync Google (PULSO-FEAT-031).
