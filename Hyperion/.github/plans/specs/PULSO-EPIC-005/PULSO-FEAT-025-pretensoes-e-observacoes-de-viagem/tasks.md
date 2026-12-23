# Tasks — Pretensões e observações de viagem

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-053 | Backend — pretensões e observações | CRUD de despesas (10 categorias, `valorEstimado > 0`) e observações (título, conteúdo, `linkUrl` validado via `new URL`, checklist normalizado com UUID e tipo inferido), sempre retornando a viagem remapeada com `totalBrl`; rotas e schemas Zod aninhados. | API | `Codigo/Pulso/api/src/services/viagemService.js`, `Codigo/Pulso/api/src/repositories/viagemRepository.js`, `Codigo/Pulso/api/src/utils/viagemMapper.js`, `Codigo/Pulso/api/src/routes/viagemRoutes.js`, `Codigo/Pulso/api/src/schemas/viagemSchemas.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 1b | `Codigo/Pulso/api/tests/unit/services/viagemService.test.js`, `Codigo/Pulso/api/tests/unit/utils/viagemMapper.test.js` | ✅ coberto |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |
| Scenario 6b | `Codigo/Pulso/api/tests/unit/schemas/viagemObservacaoLink.test.js`, `Codigo/Pulso/web/tests/unit/utils/safeExternalUrl.test.jsx` | ✅ coberto |
| Scenario 7 | — | ⚠️ lacuna |

## Divergências entre card e código
- A feature inteira está sem teste automatizado; a PULSO-TASK-060 (QA) não prevê suíte para pretensões nem observações, apesar de o card de QA citar "pretensões" no contexto.
- O enum `TipoObservacaoViagem` e o schema aceitam `DICA` e `DOCUMENTOS`, mas o servidor nunca grava esses tipos (sempre infere `CHECKLIST`/`LINK`/`GERAL`).
- ✅ Corrigido (PULSO-TASK-176): ~~`linkUrl` aceita qualquer esquema que `new URL`/Zod aceitem (ex.: `javascript:`). No web o link é renderizado em `href` com `rel="noopener noreferrer"`; o React 19 bloqueia `javascript:` em `href`, mas a API não restringe a `http(s)`.~~
- ✅ Corrigido (PULSO-TASK-215): ~~O nome `totalBrl` assume que `valorEstimado` está em BRL; o web trata assim e converte para a moeda local (PULSO-FEAT-028), enquanto o RF-040 descreve a conversão no sentido inverso (moeda local → BRL).~~ Cada pretensão guarda `moedaValor`; `totalBrl` soma as pretensões convertidas para BRL.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-176 (SEC-13) — Restringir links das observações de viagem a http(s) — ✅ corrigido: schemas de criação/edição e `viagemService` aceitam só `http:`/`https:` (`utils/httpUrl.js`); no web o formulário valida o esquema e a seção de observações só renderiza `<a>` para links http(s) (`utils/safeExternalUrl.js`).
- PULSO-TASK-215 (PRD-11) — Corrigir o sentido da conversão das pretensões (RN-070/RF-040) — ✅ corrigido: nova coluna `despesas_viagem.moeda_valor` (migration `20260805140000_pretensao_moeda_valor`, legado = `'BRL'`); novas pretensões gravam a moeda da viagem; editar o valor passa para a moeda da viagem; `mapViagem` converte cada item conforme a moeda (BRL→local nos antigos, local→BRL nos novos) com a cotação do `awesomeApiProvider` (timeout de 4 s) e devolve `valorBrl`, `valorMoeda`, `totalMoeda` e `cotacaoIndisponivel` sem derrubar a resposta (Scenario 1b). Pretensões de viagem de grupo seguem em BRL (sem conversão para moeda local naquele fluxo).
