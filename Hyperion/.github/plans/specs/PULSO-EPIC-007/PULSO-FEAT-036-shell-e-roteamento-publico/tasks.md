# Tasks — Shell e roteamento público

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-073 | Frontend — LandingPage e rotas públicas | `LandingPage` compõe header, seções e footer, faz scroll por hash e redireciona usuário autenticado; `App.jsx` registra `/`, `/termos`, `/privacidade` e `GuestRoute` em `/login` e `/register`. | Web | `Codigo/Pulso/web/src/pages/LandingPage.jsx`, `Codigo/Pulso/web/src/App.jsx`, `Codigo/Pulso/web/src/components/routing/ProtectedRoute.jsx`, `Codigo/Pulso/web/src/config/defaultAuthenticatedRoute.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx` | ⚠️ parcial |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx` | ✅ coberto |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx` | ✅ coberto |
| Scenario 6 | — | ⚠️ lacuna |

## Divergências entre card e código
- ✅ Corrigido (PULSO-TASK-223): ~~O card diz que login/register têm "o mesmo redirect" da landing, mas o comportamento difere enquanto a sessão não foi verificada: `GuestRoute` retorna `null`, já a `LandingPage` renderiza a landing e só redireciona depois (possível "piscar" da landing para usuário logado).~~ Diferença remanescente e intencional: visitante sem marcador de sessão vê a landing sem esperar o `GET /me` (evita tela vazia durante o cold start da API).
- Os testes `landingPage.test.jsx` e `landingPage.redirect.test.jsx` previstos na PULSO-TASK-080 não existem em `Codigo/Pulso/web/tests/`. (Parcial: `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx` criado na PULSO-TASK-223 cobre sessão e redirect.)

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-223 (PRD-16) — Evitar que a landing pisque para usuário logado — ✅ corrigido: com marcador de sessão (`utils/sessionHint.js`, mantido pelo store), a `LandingPage` mostra só "Carregando..." até o `GET /me` e então redireciona; visitantes sem marcador veem a landing na hora.
