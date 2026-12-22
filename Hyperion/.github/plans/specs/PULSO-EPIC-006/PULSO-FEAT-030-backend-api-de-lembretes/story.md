# Backend — API de lembretes

- **Card:** PULSO-FEAT-030 · **Épico:** PULSO-EPIC-006 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-055 · RF-058 · RN-097 · RN-099 · RN-169

## User Story
Como usuário do Pulso, quero cadastrar, editar, excluir e marcar como pagos meus lembretes financeiros (com valor, data, hora, categoria, antecedência e recorrência), para não perder vencimentos.

## Critérios de Aceite (alto nível)
- [x] `GET /api/lembretes?mes=YYYY-MM` lista os lembretes do usuário no mês, ordenados por vencimento, com `diasAteVencimento`.
- [x] `POST /api/lembretes` cria (`201`) com padrões `horaLembrete=10:00`, `antecedencia=UM_DIA`, `categoria=OUTRO`; sync Google opcional via `sincronizarGoogle`.
- [x] Falha de sync (ou Google desconectado) na criação preserva o lembrete com `sincronizado: false` (RN-097).
- [x] `PATCH /api/lembretes/:id` edita parcialmente e re-sincroniza quando título, valor, data, hora, antecedência ou categoria mudam.
- [x] `POST /api/lembretes/:id/pagar` marca `pago: true`, remove o evento Google e não gera transação (RN-099).
- [x] `DELETE /api/lembretes/:id` remove o evento Google (se houver) e exclui (`204`).
- [x] 52 categorias em 11 grupos (`reminderCategories.js`), com mapeamento de valores legados.
- [x] Recorrência mensal: `repetirMensal` + `diaRecorrencia` limitado a 1–28.
- [ ] `repetirCadaDias` opcional pela API de lembretes: o campo existe no modelo e no service, mas os schemas Zod não o aceitam (é descartado na validação).

## Fora de Escopo
- OAuth e serviço de sync Google (PULSO-FEAT-031).
- Visão mês/dia do calendário (PULSO-FEAT-032) e jobs de alerta/recorrência (PULSO-FEAT-033).
- Lembretes gerados pela Divisão de Despesas (épico separado).
