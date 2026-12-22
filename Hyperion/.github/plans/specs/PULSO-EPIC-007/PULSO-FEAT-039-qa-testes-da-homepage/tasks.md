# Tasks — QA — testes da homepage

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-080 | Frontend — páginas legais e QA | Só a parte de páginas legais foi entregue (ver PULSO-FEAT-038). Os três arquivos de teste previstos não foram criados. | Web / Testes | `Codigo/Pulso/web/src/pages/LegalDocumentLayout.jsx`, `Codigo/Pulso/web/src/pages/TermsOfUse.jsx`, `Codigo/Pulso/web/src/pages/PrivacyPolicy.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` | ✅ coberto |
| Scenario 2 | `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx`, `Codigo/Pulso/web/tests/unit/components/landing/publicHeader.test.jsx` | ✅ coberto |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/components/landing/publicHeader.test.jsx` | ✅ coberto |
| Scenario 5 | `Codigo/Pulso/web/tests/unit/components/landing/publicHeader.test.jsx` | ✅ coberto |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/pages/landingPage.test.jsx`, `Codigo/Pulso/web/tests/unit/pages/landingPage.redirect.test.jsx` | ✅ coberto |

## Divergências entre card e código
- ~~A feature e a PULSO-TASK-080 estão com status Done, mas `landingPage.test.jsx`, `landingPage.redirect.test.jsx` e `publicHeader.test.jsx` não existem em `Codigo/Pulso/web/tests/unit/`.~~ ✅ Corrigido: `landingPage.test.jsx` (PULSO-TASK-223), `publicHeader.test.jsx` (PULSO-TASK-221 e 227, em `tests/unit/components/landing/`) e `landingPage.redirect.test.jsx` (PULSO-TASK-227).
- ~~Os testes existentes `Codigo/Pulso/web/tests/unit/store/slices/themeSlice.test.js` e `Codigo/Pulso/web/tests/unit/store/slices/authSlice.test.js` não cobrem a homepage: o `PublicHeader` usa o hook `useTheme` do design system (não o `themeSlice`) e nenhum teste exercita `LandingPage` ou `GuestRoute`.~~ ✅ Corrigido em PULSO-TASK-227: o toggle de tema do `PublicHeader` e o `GuestRoute` têm testes próprios.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-227 (TST-02) — Escrever os testes prometidos pelas features de QA — ✅ corrigido: CTAs, seções, header fora da homepage, toggle de tema e redirect do `GuestRoute` em `/login` e `/register` passaram a ter testes; cenários 1 e 3 alinhados ao conteúdo atual da homepage (PULSO-TASK-222).
