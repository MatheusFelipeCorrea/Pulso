# Tasks — Frontend — edição de limites e estilos

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-103 | Frontend — BudgetEditModal, CSS e utils | Modal de edição em lote (adicionar/remover, `InputMoney`, toggle de rollover, resumo vs renda), label truncado com tooltip, folha de estilos do módulo e utilitários de mês e filtro. | Web | `Codigo/Pulso/web/src/components/features/budget/BudgetEditModal.jsx`, `Codigo/Pulso/web/src/components/features/budget/BudgetTruncatedLabel.jsx`, `Codigo/Pulso/web/src/styles/budget.css`, `Codigo/Pulso/web/src/utils/budgetUtils.js`, `Codigo/Pulso/web/src/utils/budgetFilterUtils.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/services/budgetService.test.js` | ⚠️ parcial (só o client HTTP) |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | `Codigo/Pulso/api/tests/unit/services/budgetService.test.js` | ⚠️ parcial (só o backend) |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/components/budgetEditModal.test.jsx` | ⚠️ parcial (sem renda e dentro da renda) |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 7 | — | ⚠️ lacuna |
| Scenario 8 | `Codigo/Pulso/web/tests/unit/components/budgetEditModal.test.jsx` | ✅ coberto |

## Divergências entre card e código
- Categoria adicionada entra com limite R$ 0 e não há validação no cliente: salvar sem preencher gera `400` da API.
- ~~Sem renda configurada (renda = 0), o modal mostra "Ótimo! Seu orçamento está dentro da sua renda." e sobra negativa, o que é enganoso.~~ ✅ Corrigido em PULSO-TASK-205 (aviso neutro; a linha de sobra continua exibida)
- ~~Ao falhar, `BudgetPage.handleSalvar` relança o erro e o modal não o trata (rejeição de promise não tratada no clique).~~ ✅ Corrigido em PULSO-TASK-203
- ~~O limite exibido para editar já inclui o rollover herdado; salvar mantém o valor inflado como novo limite (sem separar base e sobra).~~ ✅ Corrigido em PULSO-TASK-203
- ~~O teste do client usa payload fora do contrato real (`limite` em vez de `limiteValor` e `mesReferencia` `YYYY-MM`), então não protege o formato enviado.~~ ✅ Corrigido em PULSO-TASK-228: o teste envia `mesReferencia`/`mesOrigem`/`mesDestino` em `YYYY-MM-01` e `limiteValor`, como nos schemas Zod da API.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-203 (BUG-20) — Corrigir alertas e edição de limites do orçamento — ✅ corrigido: o modal edita só a base (limite − sobra herdada), mostra "+ sobra do mês anterior = total no mês" e envia base + sobra (o valor armazenado não muda de significado); erro ao salvar é tratado no modal, que continua aberto.
- PULSO-TASK-205 (PRD-09) — Disparar o alerta de orçamento após a transação e alinhar a tela — ✅ corrigido: sem renda configurada o modal mostra "Configure sua renda mensal para comparar o orçamento com ela." em vez de "Ótimo!".
- PULSO-TASK-228 (TST-03) — Corrigir dados fora do domínio nos testes — ✅ corrigido: `web/tests/unit/services/budgetService.test.js` usa o payload do contrato (`limiteValor`, `rolloverAtivo`, meses `YYYY-MM-01`) e confere que campos extras não são enviados.
