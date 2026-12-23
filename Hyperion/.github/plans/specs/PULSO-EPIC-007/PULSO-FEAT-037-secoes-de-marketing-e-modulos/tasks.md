# Tasks — Seções de marketing e módulos

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-074 | Frontend — landingData.js | Exporta `NAV_LINKS`, `HIGHLIGHTS`, `FEATURES` (com `tone` e `badge`), `AUDIENCE`, `BENEFITS`, `TESTIMONIALS`, `FOOTER_LINKS` e `APP_DOWNLOADS` como fonte única de conteúdo. | Web | `Codigo/Pulso/web/src/components/features/landing/landingData.js` |
| PULSO-TASK-075 | Frontend — LandingHero e DashboardPreview | Hero com badge, título com gradiente, CTA `/register`, botão de scroll para `#funcionalidades` e prova social; preview estático de sidebar, recursos (Dinheiro/VA/VR/VT), gráficos, transações, saúde financeira e metas. | Web | `Codigo/Pulso/web/src/components/features/landing/LandingHero.jsx`, `Codigo/Pulso/web/src/components/features/landing/LandingDashboardPreview.jsx` |
| PULSO-TASK-076 | Frontend — LandingSections | Exporta `LandingHighlights`, `LandingFeatures` (`#funcionalidades`), `LandingAudience` (`#para-quem`), `LandingBenefits` (`#diferenciais`), `LandingTestimonials` e `LandingCta` (`#precos`), consumindo `landingData.js` e ícones `lucide-react`. | Web | `Codigo/Pulso/web/src/components/features/landing/LandingSections.jsx` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` | ⚠️ parcial |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` | ✅ coberto |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` | ⚠️ parcial |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | — | ⚠️ lacuna |

## Divergências entre card e código
- ✅ Corrigido (PULSO-TASK-222): ~~O badge "Em breve" do Dashboard está desatualizado: o app já tem `DashboardPage` em `/dashboard` (o próprio épico pede alinhar badges ao roadmap).~~
- ✅ Corrigido (PULSO-TASK-222): ~~A âncora `#precos` aponta para o CTA final, não para uma seção de preços; o rótulo "Preços" no menu pode confundir.~~ "Preços" e "Roadmap" saíram do menu e do rodapé.
- ✅ Corrigido (PULSO-TASK-222): ~~A prova social "+5.000 usuários já confiam no Pulso" e os depoimentos são textos fixos/fictícios (sem fonte de dados) — risco de comunicação enganosa.~~
- Os mockups (`LandingDashboardPreview` e `LandingPhoneHomeShowcase`) seguem com valores ilustrativos, por serem imagens de produto e não afirmações sobre usuários.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-222 (PRD-07) — Revisar o conteúdo da homepage — ✅ corrigido: retirados prova social e depoimentos fictícios, badges alinhados ao app (Dashboard sem badge; IA Insights, Chatbot e Gamificação "Em breve"), benefícios/destaques sem funcionalidades inexistentes, links sociais genéricos removidos e menu sem "Preços"/"Roadmap" (blocos antigos comentados).
