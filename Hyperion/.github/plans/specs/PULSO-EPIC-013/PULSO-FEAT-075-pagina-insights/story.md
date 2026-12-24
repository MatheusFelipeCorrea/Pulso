# Frontend — página Insights (/insights)

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-075` · Tasks: `PULSO-TASK-150` (`InsightsPage` e client), `PULSO-TASK-151` (seções do painel e CSS). Pela atualização da Fase 4: sem cards educativos (no lugar, atalho para o assistente), Regenerar sem contador de cota e selo "Gerado com IA" / "Gerado por regras" sem citar o provedor.

## User Story
Como usuário do Pulso,
quero uma tela com o meu mês analisado,
para ver score, resumo, alertas, sugestões e projeções em um lugar só.

## Acceptance Criteria (high-level)
- [x] Rota `/insights` real (`InsightsPage`) no lugar de `InDevelopmentPage`; notificação `INSIGHT_IA` abre a tela
- [x] Cabeçalho "Insights" com navegação de mês e botão "Regenerar" (loading, toast "Insights atualizados." ou erro)
- [x] Selo "Gerado com IA" ou "Gerado por regras" conforme `geradoPor`, com tooltip, e "Atualizado em"
- [x] Seções: Saúde financeira, Resumo do mês, Como o mês deve fechar (só mês atual), Alertas, Sugestões, Impacto nas suas metas, Você vs você mesmo, Projeções, Fora do padrão e assinaturas
- [x] Atalho "Pedir ao assistente" abre `/chatbot?pergunta=…` com a pergunta de conteúdos pronta
- [x] Estados: carregando (skeleton), vazio "Sem movimentações em <mês>" com "Ir para transações", erro "Não foi possível carregar os insights" com "Tentar novamente"
- [x] `429` ao regenerar mostra "Muitas tentativas seguidas. Aguarde um minuto e tente de novo."
- [x] Client `services/insightService.js`, hook `useInsights` e `styles/insights.css`

## Out of Scope
- Cards educativos com links externos (vão para o chat, `PULSO-FEAT-110`)
- Detalhe do "Aplicar sugestão" (`PULSO-FEAT-116`) e das seções de previsão, anomalias, impacto e evolução do score (`PULSO-FEAT-117`)

## Decisões técnicas
- O mês fica na URL (`?mes=`); trocar de mês cancela a requisição anterior com `AbortController`.
- A evolução do score (30 dias) é carregada à parte; se falhar, a tela continua.
- Mensagens de erro vêm da API (`response.data.message`), com texto próprio para o `429`.
