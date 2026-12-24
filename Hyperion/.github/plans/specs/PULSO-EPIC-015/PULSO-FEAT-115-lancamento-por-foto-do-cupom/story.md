# Lançamento por foto do cupom

## Discovery
Épico: `PULSO-EPIC-015` (Chatbot Financeiro) · Card: `PULSO-FEAT-115` · Tasks: `PULSO-TASK-280` (API: leitura de cupom por visão), `PULSO-TASK-281` (UI: enviar foto no chat). Diferenças do card: foto ilegível responde `422` com "Não consegui ler esse cupom. Tente uma foto mais nítida e inteira, ou lance o gasto digitando."; IA de visão indisponível responde `503` com "Leitura de cupom indisponível no momento. Tente de novo em instantes ou digite o gasto.".

## User Story
Como usuário do Pulso,
quero tirar foto de um cupom e ver a transação pronta para confirmar,
para não digitar nada.

## Acceptance Criteria (high-level)
- [x] `POST /api/chatbot/cupom` (campo `imagem`) aceita JPEG, PNG ou WebP até 5 MB; o tipo real é conferido pelos bytes iniciais
- [x] A leitura devolve uma prévia de despesa (valor total, data, estabelecimento e categoria sugerida) que só é gravada ao Confirmar (RN-180)
- [x] Sem data usa hoje; sem estabelecimento usa "Compra"; data de amanhã vira hoje (fuso)
- [x] Sem valor, valor inválido ou acima de R$ 1.000.000, data inválida, futura distante ou de mais de 2 anos → `422`, sem inventar valores
- [x] Tipo ou tamanho inválido, ou sem arquivo → `400`; 6ª foto no mesmo minuto → `429`
- [x] A imagem fica só em memória (nunca em disco, banco ou log) (RN-184)
- [x] Sem a conversa informada, cria a conversa "Cupom fiscal"; falha na leitura não cria conversa nem mensagens
- [x] Na tela, botão "Enviar foto de cupom"; formato ou tamanho inválido é recusado antes de chamar a API

## Out of Scope
- Guardar a foto do cupom ou anexá-la à transação
- Itens do cupom (só o valor total)
- Nota fiscal eletrônica por QR code

## Decisões técnicas
- O `Content-Type` enviado pelo cliente não conta: o formato é detectado pela assinatura dos bytes (JPEG, PNG, WebP).
- O prompt de visão manda tratar todo texto da imagem como dado, nunca como instrução; o resultado passa por validação Zod antes de virar prévia.
- A prévia reaproveita o `quickAddService.montarPrevias` (mesma resolução de categoria, recurso Dinheiro e confirmação do lançamento por texto).
- A conversa de outro usuário é barrada antes de a imagem ser lida.
