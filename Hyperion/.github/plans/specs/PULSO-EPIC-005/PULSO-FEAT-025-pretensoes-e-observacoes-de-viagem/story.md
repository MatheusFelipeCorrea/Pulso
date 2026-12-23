# Pretensões e observações de viagem

- **Card:** PULSO-FEAT-025 · **Épico:** PULSO-EPIC-005 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-038 · RF-039 · RF-041 · RN-069 · RN-074

## User Story
Como usuário que planeja uma viagem, quero cadastrar gastos estimados por categoria e anotações (texto, link ou checklist), para saber quanto a viagem vai custar e não esquecer nada.

## Critérios de Aceite (alto nível)
- [x] `POST/PATCH/DELETE /api/viagens/:id/despesas[/:despesaId]` com as 10 categorias da RN-074 e `valorEstimado > 0`.
- [x] Toda operação retorna a viagem mapeada atualizada, com `totalBrl` = soma das pretensões (RN-069) e `quantidadeDespesas`.
- [x] `POST/PATCH/DELETE /api/viagens/:id/observacoes[/:observacaoId]` com título obrigatório (até 120), conteúdo opcional (até 1000), URL validada e checklist normalizado (UUID por item, itens vazios descartados).
- [x] Tipo da observação inferido no servidor: `CHECKLIST`, `LINK` ou `GERAL` (checklist + link também vira `GERAL`).
- [x] Pretensão/observação de outra viagem ou de outro usuário → `404`.
- [x] RN-070/RF-040 (PULSO-TASK-215): o valor da pretensão é digitado na moeda da viagem (`moedaValor`; legado = BRL) e a API converte cada item para BRL e para a moeda local (`valorBrl`, `valorMoeda`, `totalBrl`, `totalMoeda`, `cotacaoIndisponivel`).

## Fora de Escopo
- Telas e modais de pretensões/observações (PULSO-FEAT-028).
- ~~Conversão do total para a moeda local (feita no web, PULSO-FEAT-028).~~ Desde a PULSO-TASK-215 a conversão por item é feita na API.
