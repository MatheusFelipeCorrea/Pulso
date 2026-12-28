# Conteúdos educativos do YouTube sob pedido

## Discovery
Épico: `PULSO-EPIC-015` (Chatbot Financeiro) · Card: `PULSO-FEAT-110` · Task: `PULSO-TASK-273`. Decisão do PO: YouTube Data API v3 com fallback para link de busca; a IA nunca inventa URL. A explicação "em uma frase por que cada tema serve" não existe no código: cada vídeo ou link leva só o tema (ex.: "como economizar em delivery") e o texto da mensagem é fixo.

## User Story
Como usuário do Pulso,
quero pedir ao assistente vídeos e materiais sobre o meu problema financeiro,
para aprender no meu ritmo com temas ligados aos meus gastos.

## Acceptance Criteria (high-level)
- [x] Conteúdo só quando a própria mensagem pede (vídeo, conteúdo, curso, aprender, indicação, recomendação, canal, livro, podcast, educação financeira…)
- [x] Temas pelo perfil: saldo negativo, orçamento estourado, maior categoria, metas, VA/VR e "educação financeira para iniciantes"
- [x] Até 3 temas; um vídeo por tema (título, canal, miniatura e link) ou link de busca do YouTube quando não houver vídeo
- [x] Sem chave, erro HTTP, cota ou timeout → links de busca do YouTube para os mesmos temas
- [x] Busca com `safeSearch=strict`, `relevanceLanguage=pt`, `regionCode=BR` e chave no header
- [x] Temas proibidos filtrados: cripto, apostas, day trade, ações específicas, enriquecimento rápido, empréstimo/consignado
- [x] Pergunta comum nunca traz vídeos nem links, mesmo que a IA responda com tipo `conteudo`
- [x] Cards de vídeo e links abrem em nova aba com `rel="noopener"`

## Out of Scope
- Explicação personalizada por tema escrita pela IA
- Recomendação de produto financeiro, ação ou cripto
- Conteúdos fora do YouTube

## Decisões técnicas
- A trava é determinística (`pediuConteudo`) e roda antes da IA: pedido de conteúdo é resolvido inteiro no servidor, sem chamar a IA.
- `youtubeProvider` guarda em cache por tema por 6 h (até 200 temas); erro não entra no cache e a chave nunca vai para log.
- Só entram vídeos com `videoId` válido; a URL é montada pelo servidor (`youtube.com/watch?v=<id>`).
