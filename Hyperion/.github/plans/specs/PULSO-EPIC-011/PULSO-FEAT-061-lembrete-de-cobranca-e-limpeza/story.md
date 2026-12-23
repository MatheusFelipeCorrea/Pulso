# Lembrete de cobrança e limpeza

- **Card:** PULSO-FEAT-061 · **Épico:** PULSO-EPIC-011 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-120 · RN-086

## User Story
Como organizador de uma divisão, quero criar um lembrete no meu calendário para cobrar quem ainda não pagou e que divisões antigas já quitadas sejam limpas automaticamente, para não esquecer cobranças nem acumular histórico velho.

## Critérios de Aceite (alto nível)
- [x] `POST /api/divisoes/:id/lembrete` cria um único `Lembrete` (autolembrete, não mensagem) cobrindo 1+ participantes pendentes selecionados (RN-086), respondendo `201`.
- [x] Não cria lembrete para quem já pagou ou pagou a conta.
- [x] Um participante não pode ter 2 lembretes ativos.
- [x] O lembrete é cancelado (marcado como pago) quando todos os participantes cobertos quitam.
- [x] Excluir divisão `ATIVA` remove os lembretes vinculados.
- [x] Job diário exclui divisões `QUITADA` com `quitadaEm` há mais de 180 dias.
- [x] Excluir `QUITADA` manualmente → `400`.

## Fora de Escopo
- Envio de mensagem/notificação direta ao participante (RN-086 exige só o lembrete).
- Sincronização com Google Agenda em si (herdada do módulo Lembretes).
