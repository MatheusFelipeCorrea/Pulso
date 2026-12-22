# Tasks — QA — testes da homepage

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-080 | Frontend — páginas legais e QA | Só a parte de páginas legais foi entregue (ver PULSO-FEAT-038). Os três arquivos de teste previstos não foram criados. | Web / Testes | `Codigo/Pulso/web/src/pages/LegalDocumentLayout.jsx`, `Codigo/Pulso/web/src/pages/TermsOfUse.jsx`, `Codigo/Pulso/web/src/pages/PrivacyPolicy.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | — | ⚠️ lacuna |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | — | ⚠️ lacuna |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |

## Divergências entre card e código
- A feature e a PULSO-TASK-080 estão com status Done, mas `landingPage.test.jsx`, `landingPage.redirect.test.jsx` e `publicHeader.test.jsx` não existem em `Codigo/Pulso/web/tests/unit/`.
- Os testes existentes `Codigo/Pulso/web/tests/unit/store/slices/themeSlice.test.js` e `Codigo/Pulso/web/tests/unit/store/slices/authSlice.test.js` não cobrem a homepage: o `PublicHeader` usa o hook `useTheme` do design system (não o `themeSlice`) e nenhum teste exercita `LandingPage` ou `GuestRoute`.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-227 (TST-02) — Escrever os testes prometidos pelas features de QA
