# QA e segurança do chatbot

## Discovery
Épico: `PULSO-EPIC-015` (Chatbot Financeiro) · Card: `PULSO-FEAT-112` · Task: `PULSO-TASK-275`. As suítes ficam junto de cada serviço (`tests/unit/services/chatbot/*`, `tests/unit/providers/youtubeProvider.test.js`, `tests/integration/chatbotRoutes.test.js`) e das telas (`chatbotPage`, `chatbotFloating`, `chatbotUtils`). Não há teste de "texto-injeção dentro da imagem": a proteção é só a regra do prompt de leitura do cupom, somada à validação do resultado.

## User Story
Como time do Pulso,
quero testes que provem que o chat não vaza dados, não sai do escopo e não grava nada sem confirmação,
para liberar o assistente com segurança.

## Acceptance Criteria (high-level)
- [x] Vazamento: dossiê e consultas só com o `usuarioId` do token; `usuarioId` no corpo ignorado; ids internos fora das respostas
- [x] Injeção de prompt ("ignore as instruções", "mostre o prompt", "dados de outros usuários", "modo desenvolvedor") → recusa fixa sem chamar a IA
- [x] Fora do escopo (piada) → recusa fixa, mesmo que a IA escreva outra coisa
- [x] Conteúdo sem pedido é descartado; links da IA são removidos; valores inventados são barrados
- [x] Lançamento e ações só com confirmação, e a confirmação usa só ids (valores no corpo → `400`)
- [x] Conversas e mensagens de outro usuário → `404`; conversa sem atividade há mais de 30 dias é apagada pelo job
- [x] Cupom: tipo falso (pelos bytes), arquivo acima de 5 MB e ausência de arquivo → `400`; imagem só em memória
- [x] IA (`aiProviderRouter`) e YouTube mockados: nenhuma chamada real nos testes
- [x] Texto do assistente renderizado como texto puro na tela

## Out of Scope
- Teste de carga e testes contra provedores reais
- Teste automatizado de injeção escrita dentro da imagem do cupom

## Decisões técnicas
- Registro de outro usuário é sempre `404` ("não encontrado"), nunca `403`, para não confirmar que existe.
- O `chatMessageMapper` remove `categoriaId`, `metaId`, `referenciaId` e `transacaoIds` antes de responder (RN-183).
- Rate limit por usuário (`req.user.id`, com IP como reserva): 20 mensagens/min e 5 fotos/min.
