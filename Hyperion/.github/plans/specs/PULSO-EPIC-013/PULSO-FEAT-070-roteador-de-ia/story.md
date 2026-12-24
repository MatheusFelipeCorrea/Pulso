# Roteador de IA (aiProviderRouter) e configuração

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-070` · Task: `PULSO-TASK-141`. Decisão D-009 / RNF-020: um roteador único, compartilhado com o Chatbot (`PULSO-EPIC-015`), substitui o provider isolado com `GEMINI_API_KEY_INSIGHTS` previsto na versão de ago/2026 do card.

## User Story
Como sistema,
quero um único ponto de acesso à IA que troque de chave e de provedor sozinho quando um deles falhar,
para que Insights e Chatbot continuem funcionando no plano gratuito.

## Acceptance Criteria (high-level)
- [x] Variáveis `GEMINI_API_KEYS` (pool separado por vírgula), `GEMINI_AI_MODEL` (padrão `gemini-3.1-flash-lite`), `OPENROUTER_API_KEY` / `OPENROUTER_MODEL` (padrão `openrouter/free`) e `AI_TIMEOUT_MS` (padrão 20 s)
- [x] `gerar({ sistema, mensagens, json, temperatura, maxTokens, finalidade, imagem })` devolve `{ texto, dados, provedor, modelo }`
- [x] Rodízio entre as chaves do pool a cada chamada; chave com `429` descansa 60 s e chave com `401`/`403` descansa 10 min
- [x] `429`, `5xx`, timeout, `401`/`403`, resposta vazia ou sem JSON (no modo `json`) passam para a próxima chave e, por fim, para o OpenRouter
- [x] Sem nenhuma chave → `503` "Assistente de IA indisponível…"; todos falharam → `503` "IA temporariamente indisponível. Tente novamente em alguns minutos."
- [x] Chave vai por header e nunca aparece em log nem em mensagem de erro
- [x] Contadores de sucesso e falha por provedor, expostos sem as chaves em `GET /api/health` (`ia`)
- [x] `GEMINI_API_KEY_PDF` fica fora do pool

## Out of Scope
- Uso do roteador pelos Insights (`PULSO-FEAT-073`) e pelo Chatbot (`PULSO-EPIC-015`)
- Override de modelo por `GEMINI_INSIGHTS_MODEL`

## Decisões técnicas
- Com `imagem` (leitura de cupom do Chatbot), só o Gemini é tentado: o modelo gratuito do OpenRouter fica de fora; sem chave Gemini responde `503` "Leitura de imagem indisponível…".
- O timeout usa `AbortController` por tentativa; erros de rede são redigidos (`redigir`) contra todos os segredos configurados antes de ir para o log.
- Estado (cursor, descansos e contadores) fica em memória do processo; `_reiniciar` existe só para testes.
