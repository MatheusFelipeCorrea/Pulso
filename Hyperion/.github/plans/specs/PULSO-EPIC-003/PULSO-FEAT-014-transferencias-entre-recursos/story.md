# Transferências entre recursos

- **Card:** PULSO-FEAT-014 · **Épico:** PULSO-EPIC-003 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-140

## User Story
Como estudante usuário do Pulso, quero registrar uma transferência entre meus recursos (ex.: Dinheiro → Poupança), para mover saldo sem que isso apareça como receita ou despesa nos meus relatórios.

## Critérios de Aceite (alto nível)
- [x] `POST /api/transacoes` com `tipo=TRANSFERENCIA` exige `recursoDestino` diferente de `recurso` e grava sem `categoriaId`.
- [x] Saldo por recurso debita a origem e credita o destino (`calcularSaldosPorRecurso`).
- [x] Transferências não entram nos totais de receitas/despesas do `/resumo`.
- [x] Notificação `TRANSFERENCIA_REGISTRADA` ("Transferência registrada") é criada ao registrar.
- [x] Edição permite converter despesa/receita em transferência (limpa categoria) e vice-versa (limpa recurso de destino).
- [x] Formulário tem toggle "Transferência", selects "Recurso de origem"/"Recurso de destino" mutuamente excludentes e validação client-side.
- [ ] Transferência recorrente: o job de recorrência não copia `recursoDestino` para as filhas (ver divergências).

## Fora de Escopo
- Transferência entre usuários ou contas bancárias externas.
- Marcadores de transferência no calendário/dashboards (outros épicos).
