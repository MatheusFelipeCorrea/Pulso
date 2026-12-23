# Backend — API core de dívidas

- **Card:** PULSO-FEAT-064 · **Épico:** PULSO-EPIC-012 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-126, RF-127, RF-128 · RN-075, RN-079

## User Story
Como usuário autenticado do Pulso, quero registrar, listar, editar e excluir empréstimos pessoais (quem me deve e a quem eu devo), para controlar valores emprestados sem misturá-los com minhas transações.

## Critérios de Aceite (alto nível)
- [x] `POST /api/dividas` cria dívida `ME_DEVEM` ou `EU_DEVO` com pessoa (nome livre, normalizado), valor, data do empréstimo, prazo opcional e observação (201)
- [x] `GET /api/dividas` lista paginada (`pagina`, `limite` ≤ 100) com filtros de direção, quitada, status (`vencida`/`vence_breve`), busca por nome, período do empréstimo, período do prazo e ordenação por valor; totais nos headers `X-Total-Count`, `X-Total-Pages`, `X-Current-Page`
- [x] `PATCH /api/dividas/:id` edita campos parciais; bloqueia dívida quitada e valor menor que o já pago
- [x] `DELETE /api/dividas/:id` exclui só dívidas em aberto (204); quitada → 400
- [x] Data do empréstimo ≤ hoje; prazo de devolução > data do empréstimo; observação ≤ 250 caracteres
- [x] Todas as rotas exigem JWT e só enxergam dívidas do próprio usuário
- [x] Criar/editar dívida não gera transação (RN-079): o service só acessa `debtRepository`
- [ ] Ao editar só a `dataEmprestimo`, o prazo já salvo não é revalidado contra a nova data (ver divergências)

## Fora de Escopo
- Pagamentos, quitação e reabertura (PULSO-FEAT-065)
- Resumo consolidado e contadores (PULSO-FEAT-066)
- Alertas e limpeza automática (PULSO-FEAT-067)
- Vínculo da pessoa a um contato/usuário do sistema (pessoa é nome livre)
