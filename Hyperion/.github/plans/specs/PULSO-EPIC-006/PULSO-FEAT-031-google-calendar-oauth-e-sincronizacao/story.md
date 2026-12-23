# Google Calendar — OAuth e sincronização

- **Card:** PULSO-FEAT-031 · **Épico:** PULSO-EPIC-006 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-054 · RF-056 · RF-057 · RF-058b · RN-096 · RN-097 · RN-169

## User Story
Como usuário do Pulso, quero conectar meu Google Agenda (separado do login) para que meus lembretes apareçam num calendário "Pulso" e alterações feitas no Google voltem para o Pulso, podendo desconectar quando quiser.

## Critérios de Aceite (alto nível)
- [x] `GET /api/calendario/google/status` retorna `{ conectado, email }`, buscando e salvando o email se ainda não estiver salvo.
- [x] `GET /api/calendario/google/url` gera URL OAuth (`access_type=offline`, `prompt=consent`, escopos `calendar` + `userinfo.email`) com callback em `GOOGLE_CALENDAR_CALLBACK_URL` (ou derivado do host).
- [x] `GET /api/calendario/google/callback` troca o `code`, grava tokens criptografados (AES-256-GCM), ativa a integração, garante o calendário "Pulso" e redireciona para `/calendar?google=connected`.
- [x] `POST /api/calendario/google/desconectar` remove o calendário "Pulso", desvincula os lembretes, revoga o token no Google e desativa a integração (`204`).
- [x] `GET /api/calendario/google/sync/pendentes` e `POST /api/calendario/google/sync` (escopos `futuros`, `futuros_nao_pagos`, `todos`) para resync em lote.
- [x] Evento com `horaLembrete` (padrão 10:00, duração 1 h), popup conforme antecedência em minutos; recriação do evento em `404`/`410`.
- [x] `importarAlteracoesDoGoogle` traz título e data alterados no Google (janela −90/+365 dias, até 250 eventos).
- [x] Token renovado pelo Google é persistido criptografado (`client.on('tokens')`).
- [ ] "Desconectar limpa tokens": os tokens criptografados permanecem em `tokensGoogle` após desconectar.
- [ ] `state` do OAuth protegido contra CSRF: o `state` é o próprio `usuarioId`, sem assinatura ou nonce.

## Fora de Escopo
- Login social com Google (PULSO-EPIC-001 / PULSO-FEAT-003).
- UI do banner e do modal de resync (PULSO-FEAT-034).
