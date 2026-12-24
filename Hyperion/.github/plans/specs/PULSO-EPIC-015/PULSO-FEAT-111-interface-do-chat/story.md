# Interface do chat: /chatbot e assistente flutuante

## Discovery
Épico: `PULSO-EPIC-015` (Chatbot Financeiro) · Card: `PULSO-FEAT-111` · Task: `PULSO-TASK-274`. A rota `/chatbot` deixou de cair no `InDevelopmentPage`. Diferenças do card: o assistente flutuante começa uma conversa nova (não abre a mais recente) e tem o botão "Nova conversa"; não há atalho de teclado Esc próprio nem botão "Tentar de novo" — falha de envio devolve o texto à caixa com aviso, e falha ao abrir uma conversa mostra o erro no lugar das mensagens.

## User Story
Como usuário do Pulso,
quero conversar com o assistente numa tela própria ou num painel que abre de qualquer lugar do app,
para tirar dúvidas sem perder o que estou fazendo.

## Acceptance Criteria (high-level)
- [x] `/chatbot` com lista lateral "Conversas" (Nova conversa, abrir, renomear e excluir com confirmação), agrupada em Hoje, Ontem, Últimos 7 dias e Mais antigas
- [x] Em telas pequenas a lista abre pelo botão "Conversas"
- [x] Estado vazio "Como posso ajudar?" com os atalhos do perfil; clicar envia a pergunta
- [x] `?pergunta=` na URL só preenche a caixa (até 1.000 caracteres), sem enviar
- [x] Assistente flutuante (botão "Abrir assistente") nas telas autenticadas, exceto em `/chatbot`, com "Nova conversa", "Abrir em tela cheia" e "Fechar assistente"; só chama a API depois da primeira abertura
- [x] Texto do assistente sempre como texto puro (sem HTML); cards de prévia, ação, dívida, simulação e vídeo quando vierem
- [x] Estados: carregando, "O assistente está respondendo", erro ao abrir a conversa, aviso de `429` e selo "Modo limitado"
- [x] Acessível: `role="log"` com `aria-live="polite"`, Enter envia e Shift+Enter quebra linha, caixa limitada a 1.000 caracteres

## Out of Scope
- Feedback 👍/👎 nas respostas (decisão do PO)
- App mobile

## Decisões técnicas
- `useChatbot` concentra conversas, mensagens e ações; toda ação devolve `{ ok, erro }` e a tela decide o aviso (toast).
- A mensagem do usuário aparece na hora como temporária e é trocada pela gravada; se o envio falha, sai da lista e o texto volta para a caixa.
- A caixa remonta ao trocar de conversa (`chave`) para não levar rascunho de uma conversa para outra.
- O painel flutuante fica montado depois da primeira abertura, para guardar a conversa ao fechar e reabrir.
