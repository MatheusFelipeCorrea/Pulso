# Resumo semanal por notificação

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-118` · Task: `PULSO-TASK-286`. Diferente da revisão semanal guiada (RF-144), que segue fora do escopo. O critério "respeita as preferências de notificação" não tem filtro no código: `criarNotificacao` grava e entrega sem consultar preferências.

## User Story
Como usuário do Pulso,
quero um resumo curto da minha semana todo começo de semana,
para acompanhar sem abrir o app.

## Acceptance Criteria (high-level)
- [x] Job toda segunda-feira, 08:00 (São Paulo), publica um evento `SEMANAL` em `event.ai-insights` para quem teve transação nos últimos 7 dias
- [x] Notificação `INSIGHT_IA` "Resumo da sua semana" com gasto da semana, comparação com a semana anterior, categoria que mais pesou e, se houver, alerta de orçamento acima de 80%; link `/insights`
- [x] Texto montado por regras (`geradoPor: "regras"`), sem gastar IA
- [x] Quem não teve movimento na semana não recebe nada
- [x] Um envio por usuário por semana (`metadados.chave = semanal:<segunda-feira>`), mesmo se o job rodar duas vezes

## Out of Scope
- Revisão semanal guiada (RF-144)
- Filtro por preferências de notificação

## Decisões técnicas
- A semana resumida vai de 7 dias atrás até ontem; a anterior, de 14 a 8 dias atrás.
- Textos de variação: "igual à semana anterior", "N% a mais/a menos que na anterior" ou só o gasto quando não houve semana anterior.
- Falha ao ler o orçamento não impede o resumo; em outros dias o job não faz nada, a menos que seja forçado.
