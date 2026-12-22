# Vincular meta e marcar comprado

- **Card:** PULSO-FEAT-054 · **Épico:** PULSO-EPIC-010 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-137, RF-138 · RN-092, RN-093

## User Story
Como usuário do Pulso, quero vincular um item desejado a uma meta financeira e, ao comprá-lo, registrar a despesa e concluir a meta automaticamente, para não ter de lançar a compra manualmente.

## Critérios de Aceite (alto nível)
- [x] `POST /:id/vincular-meta` com `criarMeta` cria a meta ("Comprar: {nome}" por padrão) e vincula
- [x] `POST /:id/vincular-meta` com `metaId` vincula meta existente; `ajustarMetaValor` iguala o `valorAlvo` ao valor do item
- [x] Na criação do item (`vincularMeta: true`), a meta existente é validada (pertence ao usuário e está ATIVA/PAUSADA)
- [x] `DELETE /:id/vincular-meta` remove o `metaId`
- [x] `POST /:id/comprar` cria DESPESA "Compra: {nome}" na categoria "Compras" (ou `categoriaId`), recurso `DINHEIRO` por padrão, e marca o item COMPRADO com `compradoEm` e `transacaoId`
- [x] Meta vinculada não CONCLUIDA/CANCELADA vira CONCLUIDA com `concluidaEm` (RN-093)
- [x] Item já COMPRADO bloqueia nova compra e novo vínculo
- [ ] Bloquear meta CANCELADA/CONCLUIDA **em `POST /:id/vincular-meta` com `metaId`**: não é verificado nesse endpoint
- [ ] RN-092 prevê "opção" de registrar a transação: o código sempre cria a despesa

## Fora de Escopo
- Estorno da despesa ou "descomprar" um item
- Aporte automático na meta
