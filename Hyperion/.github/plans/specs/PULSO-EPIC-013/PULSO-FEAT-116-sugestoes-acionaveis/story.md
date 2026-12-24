# Sugestões acionáveis (Aplicar sugestão)

## Discovery
Épico: `PULSO-EPIC-013` (Insights Inteligentes) · Card: `PULSO-FEAT-116` · Tasks: `PULSO-TASK-282` (API das ações), `PULSO-TASK-283` (botão e janela de confirmação). Escopo definido com o PO em 24/12/2026. A sugestão dispensada não some da lista: fica marcada como "Dispensada", sem os botões.

## User Story
Como usuário do Pulso,
quero aplicar uma sugestão com um clique, depois de confirmar,
para sair da leitura do insight e já agir.

## Acceptance Criteria (high-level)
- [x] Ações calculadas por regras no servidor; a IA só escreve título e texto por chave (RN-185)
- [x] `ORCAMENTO`: categoria sem orçamento, 15% ou mais acima da média dos 3 meses anteriores e gasto de pelo menos R$ 50 → limite igual à média arredondada para cima (de R$ 10 em R$ 10); até 3
- [x] `META`: sem meta de reserva e com sobra média positiva → meta "Reserva de Emergência" com prazo de 12 meses
- [x] `LEMBRETE`: assinatura do mês corrente entre R$ 10 e R$ 300 com cobrança futura → lembrete "Revisar assinatura …" na data prevista; até 2
- [x] `POST /api/insights/sugestoes/aplicar` e `/dispensar` com `{ mes, chave }`; o servidor recalcula a ação e cria pelo serviço da própria tela (orçamento, meta ou lembrete)
- [x] Aplicar é idempotente; chave com status persistido em `insights_acoes` (estável por mês, RN-186), sobrevivendo ao regenerar
- [x] Na tela: "Aplicar sugestão" abre a janela "O que será feito" e só cria ao "Confirmar"; aplicada mostra "Aplicada" e "Ver onde foi criada"; dispensada mostra "Dispensada"
- [x] Mês passado: sugestões só para consulta, sem botões

## Out of Scope
- Esconder a sugestão dispensada da lista
- Desfazer uma sugestão aplicada

## Decisões técnicas
- Nada do cliente além de `mes` e `chave` vira parâmetro; a chave segue `^(ORCAMENTO|META|LEMBRETE|GERAL):[A-Za-z0-9_-]{1,70}$`.
- O orçamento é salvo mantendo os limites já existentes do mês; se a categoria ganhou limite nesse meio tempo responde `409`.
- Sugestão dispensada ainda pode ser aplicada depois; dispensar não desfaz uma aplicada.
- Links de "Ver onde foi criada": `/budget`, `/goals` e `/calendar`.
