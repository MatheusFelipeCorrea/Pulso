# Metas compartilhadas e aportes

- **Card:** PULSO-FEAT-042 · **Épico:** PULSO-EPIC-008 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-096–097 · RN-118–119

## User Story
Como membro de um grupo, quero criar metas financeiras compartilhadas e registrar meus aportes, para acompanhar quanto cada um já contribuiu até a meta ser atingida.

## Critérios de Aceite (alto nível)
- [x] `POST /grupos/:id/metas` cria de 1 a 5 metas por chamada, em transação `Serializable` que reconta as metas ativas (limite de 5 ativas por grupo).
- [x] `POST /grupos/:id/metas/:metaId/aportes` registra o aporte com o `usuarioId` de quem fez (RN-118) e recalcula `valorAtual` pela soma dos aportes.
- [ ] Quando `valorAtual >= valorAlvo`, a meta passa a `CONCLUIDA` e todos os membros (inclusive o autor) recebem `META_ATINGIDA` com `escopo: "GRUPO"` (RN-119). A lógica existe, mas o update grava `concluidaEm`, campo que não existe em `MetaGrupo`; pela leitura do código, o aporte que atinge o alvo falha e a transação é revertida (ver divergências).
- [x] Criação de metas notifica os demais membros com `GRUPO_ATIVIDADE`.
- [x] O detalhe expõe `metasLista` (ativas e concluídas, com `percentual` e `aportesPorMembro`) e `meta` (agregado das metas).

## Fora de Escopo
- Edição/exclusão de metas do grupo (não há rotas).
- Metas pessoais (outro épico).
