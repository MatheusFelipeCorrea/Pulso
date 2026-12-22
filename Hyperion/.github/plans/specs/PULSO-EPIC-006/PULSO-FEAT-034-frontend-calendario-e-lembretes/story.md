# Frontend — calendário e lembretes

- **Card:** PULSO-FEAT-034 · **Épico:** PULSO-EPIC-006 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-054 · RF-055 · RF-056 · RF-057 · RF-058 · RF-058b · RN-100 · RN-169

## User Story
Como usuário do Pulso, quero uma tela `/calendar` com grade mensal, detalhe do dia, próximos vencimentos e gestão de lembretes integrada ao Google Agenda, para acompanhar e agir sobre meus compromissos financeiros num só lugar.

## Critérios de Aceite (alto nível)
- [x] Rota autenticada `/calendar` (`App.jsx`) com `CalendarPage`; aceita `?mes=YYYY-MM` e `?data=YYYY-MM-DD` (deep link das notificações).
- [x] Navegação mês anterior/próximo, seleção de dia e marcadores (receita, despesa, misto, lembrete, recebimento fixo).
- [x] `CalendarInsightCard` com receitas, despesas, saldo, transações e variações; `UpcomingReminders` com contagem regressiva e status de pagamento.
- [x] `GoogleCalendarBanner`: status com email, conectar (redireciona para o OAuth), desconectar, "Sincronizar anteriores (N)"; trata `?google=connected`.
- [x] `GoogleResyncModal` com escopos "Futuros não sincronizados" e "Todos os não sincronizados".
- [x] `ReminderFormModal`: título, valor opcional, data, hora, antecedência, 52 categorias agrupadas, toggle de sync (desabilitado sem Google, com orientação) e repetição mensal (dias 1–28).
- [x] Excluir com `ConfirmModal`; marcar pago/feito com rótulo conforme o lembrete ter valor.
- [ ] "Marcar pago … com confirmação": marcar pago é executado direto, sem confirmação (só excluir pede confirmação).
- [ ] Feedback fiel do sync na criação: o toast "Lembrete criado e sincronizado com o Google Agenda!" aparece mesmo quando a API devolve `sincronizado: false`.

## Fora de Escopo
- Regras de negócio e contratos da API (PULSO-FEAT-030 a PULSO-FEAT-033).
- Repetição "a cada N dias" (sem campo na UI).
