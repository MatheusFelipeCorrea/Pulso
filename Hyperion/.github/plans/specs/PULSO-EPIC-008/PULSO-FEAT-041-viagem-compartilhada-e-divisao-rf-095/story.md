# Viagem compartilhada e divisão RF-095

- **Card:** PULSO-FEAT-041 · **Épico:** PULSO-EPIC-008 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-092–095 · RN-115–117

## User Story
Como membro de um grupo, quero vincular uma viagem ao grupo, registrar minhas pretensões de gasto e escolher como o custo é dividido, para saber quanto cada pessoa deve contribuir.

## Critérios de Aceite (alto nível)
- [x] `POST /grupos/:id/viagem` vincula uma viagem nova (destino, moeda, data) ou copia uma viagem pessoal (`viagemId`); só uma viagem por grupo (checagem no service + `@@unique([grupoId])`).
- [x] `PATCH` e `DELETE /grupos/:id/viagem` editam e desvinculam a viagem (só `ADMIN`).
- [x] `POST/PATCH/DELETE /grupos/:id/viagem/despesas[/:despesaId]`: pretensões gravadas com `adicionadoPorId`; editar/excluir só pelo autor.
- [x] Total do grupo e subtotal por membro calculados no detalhe (RF-094).
- [x] `PATCH /grupos/:id/modo-divisao` persiste `PRETENSAO` ou `IGUAL` (RF-095).
- [x] `GET /grupos/:id/viagem/media-passagem?origem=` devolve estimativas de transporte da viagem.
- [x] `calcularSaldosViagem` (web): em `PRETENSAO` cada um deve a própria pretensão; em `IGUAL` saldo = pretensão − total/membros (crédito ou débito).
- [x] Pretensões não são apagadas quando o autor sai do grupo (RN-117) — o vínculo é com o usuário, não com `MembroGrupo`.
- [ ] RN-114 ("admin gerencia viagem"): vincular a viagem e trocar o modo de divisão são liberados para qualquer membro.

## Fora de Escopo
- Acerto de contas "quem paga quem" e divisão por % (módulo `/expense-split`, RF-115–120).
- Telas (PULSO-FEAT-044).
