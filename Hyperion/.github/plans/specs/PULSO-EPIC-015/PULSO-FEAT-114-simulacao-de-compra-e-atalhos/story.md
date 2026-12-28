# Simulação de compra e atalhos por perfil

## Discovery
Épico: `PULSO-EPIC-015` (Chatbot Financeiro) · Card: `PULSO-FEAT-114` · Tasks: `PULSO-TASK-278` (API: simulação e atalhos), `PULSO-TASK-279` (UI: card e chips). Diferenças do card: a compra à vista mostra o valor, a sobra e "em quantos meses a sobra junta o valor" (não há "impacto no saldo"); os rótulos dos atalhos são "Saldo de VA/VR", "Minhas metas", "Meu orçamento" e "Minhas dívidas"; sem base de dados o veredito é `SEM_BASE` ("Sem dados suficientes").

## User Story
Como usuário do Pulso,
quero simular uma compra pelo chat e ver atalhos de pergunta que combinam comigo,
para decidir rápido sem abrir o planejamento de compra.

## Acceptance Criteria (high-level)
- [x] Frase com valor ("posso comprar algo de 3000 em 10x?") é simulada pelo servidor sem chamar a IA
- [x] Card com parcela, total, juros (se houver), sobra mensal, parcela na sobra, comprometimento da renda e veredito Cabe / Cabe, mas fica apertado / Não cabe agora
- [x] Parcela pela tabela Price quando há juros; sem juros divide o valor
- [x] Apertado quando a parcela passa de 70% da sobra ou de 30% da renda (RN-091); Não cabe quando passa da sobra ou não há sobra
- [x] Sobra = média dos 3 meses anteriores (RN-088); sem receita usa a renda planejada do perfil
- [x] Sem renda e sem sobra → "Sem dados suficientes", com texto do que falta e sem veredito
- [x] Valor, parcelas (1 a 120) e juros (0% a 30%) validados; faltando o valor, o chat pergunta
- [x] `GET /api/chatbot/atalhos` devolve até 6 atalhos de um catálogo fixo, escolhidos pelo perfil; clicar envia a mensagem do atalho

## Out of Scope
- Planejamento de compra completo (tela própria)
- Atalhos personalizados pelo usuário

## Decisões técnicas
- Todos os números da simulação vêm do servidor; o texto também é montado pelo servidor (RN-185).
- Simulação pedida pela IA sem valor na frase usa os números da IA só depois de validados.
- Os atalhos nunca levam dado pessoal: `id` estável, `rotulo` e `mensagem` fixos.
