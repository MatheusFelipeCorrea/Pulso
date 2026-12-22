# QA — testes de lembretes

- **Card:** PULSO-FEAT-035 · **Épico:** PULSO-EPIC-006 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** não citados no card (cobre RF-054–058, RF-058b, RN-094–100 do épico)

## User Story
Como time do Pulso, quero suítes unitárias de API e Web para lembretes, sync Google, alertas, recorrência e calendário, para detectar regressões nesses fluxos críticos.

## Critérios de Aceite (alto nível)
- [x] As 10 suítes de API listadas na task existem (services, jobs e utils de lembretes/calendário/Google).
- [x] As 3 suítes de Web listadas existem (services de lembretes e calendário, `reminderUtils`).
- [x] Cobrem CRUD, preservação do lembrete com falha de sync (RN-097), marcar pago (RN-099), alertas por antecedência, recorrência mensal/por dias e visão mês/dia.
- [ ] Cobertura do import Google → Pulso (RF-058b): só o caso "desconectado" é testado.
- [ ] Testes de rota/HTTP (validação Zod, `401`, isolamento por usuário) e de componentes React do calendário: inexistentes.

## Fora de Escopo
- Testes E2E e de integração com o Google real.
