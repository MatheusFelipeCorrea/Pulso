# QA — testes da homepage

- **Card:** PULSO-FEAT-039 · **Épico:** PULSO-EPIC-007 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** não citados no card (cobre RF-084–087 via épico)

## User Story
Como time de desenvolvimento, quero suítes de regressão da homepage pública (render, CTAs, redirect autenticado e header), para garantir que mudanças futuras não quebrem a porta de entrada do produto.

## Critérios de Aceite (alto nível)
- [ ] `tests/unit/pages/landingPage.test.jsx` — render das seções e CTAs para `/register`
- [ ] `tests/unit/pages/landingPage.redirect.test.jsx` — redirect para `/dashboard` quando autenticado
- [ ] `tests/unit/components/publicHeader.test.jsx` — links de navegação e toggle de tema

Nenhum desses arquivos existe em `Codigo/Pulso/web/tests/`; não há qualquer teste que importe componentes de `components/features/landing/`, `LandingPage`, `GuestRoute` ou as páginas legais.

## Fora de Escopo
- Testes E2E/visuais de responsividade
- Testes de backend (a homepage não tem API)
