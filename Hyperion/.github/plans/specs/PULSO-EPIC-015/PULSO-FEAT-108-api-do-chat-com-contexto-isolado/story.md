# API do chat com contexto isolado e guardrails

## Discovery
Épico: `PULSO-EPIC-015` (Chatbot Financeiro) · Card: `PULSO-FEAT-108` · Tasks: `PULSO-TASK-269` (contexto, prompt e guardrails), `PULSO-TASK-270` (rotas, conversas, rate limit e limpeza). O envio responde `201` (e não `200`, como no card) com `{ conversa, mensagemUsuario, resposta }`; o tipo fica em `resposta.metadados.tipo`.

## User Story
Como usuário do Pulso,
quero perguntar sobre as minhas finanças em linguagem natural,
para tirar dúvidas rápidas com os meus números reais, sem abrir várias telas.

## Acceptance Criteria (high-level)
- [x] `POST /api/chatbot/mensagens` (autenticado) cria a conversa quando não vem `conversaId` e grava a mensagem do usuário e a do assistente
- [x] O dossiê enviado à IA sai só do `usuarioId` do token: sem e-mail, ids de registros, grupos ou tokens; `usuarioId` no corpo é ignorado
- [x] A IA recebe o dossiê no sistema e as últimas 10 mensagens da conversa aberta (nunca outras conversas)
- [x] Tentativa de burlar as regras (barreira antes da IA) ou recusa da IA → texto fixo "Só posso te ajudar com assuntos financeiros 💜"
- [x] Texto da IA sem links, sem caracteres de controle, até 1.200 caracteres; valor que não está no dossiê é barrado
- [x] Mensagem vazia ou acima de 1.000 caracteres → `400`; 21ª mensagem no mesmo minuto → `429`
- [x] Conversas: listar, criar, abrir, renomear e excluir só as próprias (de outro usuário → `404`); título automático até 60 caracteres; limite de 50 conversas (`409`)
- [x] Job diário apaga conversas sem atividade há mais de 30 dias
- [x] IA indisponível ou fora do formato → resposta por regras com `limitado: true` (RN-182)

## Out of Scope
- Lançamento com prévia (`PULSO-FEAT-109`), conteúdos do YouTube (`PULSO-FEAT-110`) e ações extras (`PULSO-FEAT-113`)
- Memória de longo prazo entre conversas
- Interface do chat (`PULSO-FEAT-111`)

## Decisões técnicas
- A resposta da IA é uma proposta tipada validada por Zod (`resposta`, `lancamento`, `aporte`, `lembrete`, `divida`, `simulacao`, `conteudo`, `recusa`); tudo que grava ou calcula é do servidor.
- Toda consulta de conversa/mensagem filtra por `usuarioId`: registro alheio é "não encontrado" (`404`), nunca "proibido".
- Cada mensagem gravada renova `atualizadoEm` da conversa, que conta os 30 dias de retenção (RN-130).
- O histórico da IA é lido antes de gravar a mensagem nova, para não duplicá-la.
