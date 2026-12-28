# Previsão de fechamento, anomalias e impacto nas metas

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-117` · Tasks: `PULSO-TASK-284` (serviços de análise e API), `PULSO-TASK-285` (seções da página). Escopo definido com o PO em 24/12/2026. Tudo determinístico: a IA só redige (RN-185).

## User Story
Como usuário do Pulso,
quero saber como meu mês vai fechar e o que está fora do normal,
para corrigir a rota antes do fim.

## Acceptance Criteria (high-level)
- [x] Previsão (só mês corrente com dados): despesas previstas pelo ritmo variável até hoje mais as assinaturas que ainda vão cair; receitas previstas, resultado e saldo previsto no fim do mês; confiança alta (≥15 dias), média (≥7) ou baixa
- [x] Anomalias: `CATEGORIA_ACIMA` (acima da média + 2 desvios, com 3+ meses de histórico e ≥ R$ 50), `POSSIVEL_DUPLICIDADE` (mesma descrição, valor e recurso em até 2 dias) e `GASTO_ATIPICO` (≥ 3× a média da categoria e ≥ R$ 100); no máximo 5, sempre "possível"
- [x] Assinaturas: mesma descrição normalizada em 3+ meses seguidos, até 2 lançamentos por mês e valores dentro de ±10%; valor médio, dia de cobrança, próxima prevista, custo anual e total mensal (até 8)
- [x] Impacto nas metas: até 3 metas de prazo mais curto, meses no ritmo atual (aportes dos últimos 3 meses ou valor sugerido) contra meses com a economia das sugestões
- [x] Seletor de mês com os últimos 12 meses; mês futuro bloqueado; meses fechados só para leitura
- [x] Evolução do score dos últimos 30 dias (`historico_score`); com menos de 2 pontos mostra "A evolução do score aparece depois de alguns dias de uso."
- [x] Mês sem movimento mostra o estado vazio explicativo

## Out of Scope
- Ações a partir das assinaturas além do lembrete (`PULSO-FEAT-116`)
- Previsão para meses fechados

## Decisões técnicas
- Assinaturas já cobradas no mês ficam fora do ritmo variável da previsão, para não contar duas vezes.
- Mês corrente sem a cobrança ainda continua a sequência da assinatura a partir do mês anterior.
- Duplicidade ignora assinaturas e valores abaixo de R$ 5.
- Seções: "Como o mês deve fechar", "Fora do padrão e assinaturas", "Impacto nas suas metas" e "Últimos 30 dias" no card de Saúde financeira.
