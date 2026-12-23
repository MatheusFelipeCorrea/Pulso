# Frontend — página de transações

- **Card:** PULSO-FEAT-016 · **Épico:** PULSO-EPIC-003 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-015 · RF-016 · RF-022 · RF-023 · RF-024

## User Story
Como estudante usuário do Pulso, quero uma tela de transações com resumo, filtros, lista agrupada por data e modais para criar, editar e excluir, para gerenciar minhas movimentações em um só lugar, no desktop ou no celular.

## Critérios de Aceite (alto nível)
- [x] Rota `/transactions` (sob o layout principal) carrega lista e resumo em paralelo (`Promise.all` + `AbortController`), com 10 itens por página.
- [x] Lista agrupada por data ("d de MMMM de yyyy"), com estados de carregamento, vazio ("Nenhuma transação encontrada") e erro (toast).
- [x] Filtros de período (mês atual por padrão), categoria, tipo, recurso e busca por descrição/tag; alterações ficam pendentes até clicar "Filtrar"; "Limpar filtros" volta ao padrão.
- [x] Cards de resumo (saldo, receitas, despesas) refletem os filtros ativos e o `modo` retornado pela API.
- [x] Modal criar/editar com validação client-side, tags inline, recorrência e sugestão de categoria; toasts de sucesso/erro com a mensagem da API.
- [x] Modal de exclusão com opções para série recorrente; botões "Tags" e "Categorias" abrem a gestão inline.
- [x] Estilos responsivos em `transactions.css` (breakpoints 1024px e 768px).
- [ ] Filtrar/Limpar são **um único botão** que alterna o rótulo, não dois botões.

## Fora de Escopo
- Regras de negócio do backend (PULSO-FEAT-012 a 015).
- Dashboard e relatórios.
