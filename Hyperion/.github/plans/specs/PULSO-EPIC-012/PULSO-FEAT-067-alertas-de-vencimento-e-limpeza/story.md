# Alertas de vencimento e limpeza

- **Card:** PULSO-FEAT-067 · **Épico:** PULSO-EPIC-012 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-132 · RN-077

## User Story
Como usuário com empréstimos com prazo, quero ser avisado quando o vencimento se aproxima e não acumular dívidas quitadas antigas, para cobrar ou pagar a tempo e manter a lista limpa.

## Critérios de Aceite (alto nível)
- [x] Job diário verifica dívidas abertas com prazo e cria notificação `DIVIDA_COBRANCA` quando faltam 7, 2 ou 0 dias
- [x] Dívidas com saldo restante ≤ 0 são ignoradas
- [x] Deduplicação via `verificarNotificacaoDuplicadaDivida` (mesma dívida no mesmo dia de alerta)
- [x] Notificação com título "Vencimento de dívida", saldo restante em BRL e `linkAcao: /debts`, enviada ao dono da dívida
- [x] Job de limpeza remove dívidas quitadas com `dataQuitacao` há mais de 180 dias e loga a quantidade
- [x] Excluir manualmente uma dívida quitada → 400
- [x] Jobs registrados no catálogo (`node-cron` + fila) e no endpoint `/api/cron/daily`

## Fora de Escopo
- Configuração pelo usuário dos dias de antecedência
- Envio por e-mail/push (só notificação in-app)
- Alerta para dívidas já vencidas (após o dia 0)
