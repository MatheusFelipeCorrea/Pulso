# Cálculos, progresso e reserva de emergência

- **Card:** PULSO-FEAT-019 · **Épico:** PULSO-EPIC-004 · **Sprint:** não definida (`null` no card)
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-029 · RF-030 · RF-142 · RN-067 · RN-068

## User Story
Como usuário com metas, quero ver o progresso, quanto guardar por mês, se a meta é de curto ou longo prazo e se ela venceu, e receber uma sugestão de valor para minha reserva de emergência, para decidir quanto poupar.

## Critérios de Aceite (alto nível)
- [x] `GET /api/metas/sugestao-reserva-emergencia?meses=N` (padrão 6, máximo 60) retorna `mediaGastoMensal`, `meses`, `valorSugerido`, `mesesHistoricoAnalisado` (3).
- [x] A média usa as despesas dos 3 meses completos anteriores ao mês corrente.
- [x] `calcProgressoMeta`: `valorRestante` nunca negativo e `percentual` limitado a 100%.
- [x] `calcValorMensalSugerido` = `valorRestante ÷ diffMesesAte(prazo)`, com mínimo de 1 mês (RN-067).
- [x] `inferirTipoMeta`: até 6 meses → `CURTO_PRAZO`; senão `LONGO_PRAZO`.
- [x] `metaEstaVencida`: prazo anterior a hoje e status diferente de CONCLUIDA/CANCELADA (RN-068).
- [x] `mapMeta` expõe `valorRestante`, `percentual`, `valorMensalSugerido`, `mesesRestantes`, `vencida`, `aportes`, `quantidadeAportes`.
- [ ] Sugestão semanal (RF-029 cita "mês/semana"): só o valor mensal foi implementado.

## Fora de Escopo
- CRUD e rotas de metas (PULSO-FEAT-018) e aportes (PULSO-FEAT-020).
- Tela do atalho "Reserva de Emergência" (PULSO-FEAT-021).
