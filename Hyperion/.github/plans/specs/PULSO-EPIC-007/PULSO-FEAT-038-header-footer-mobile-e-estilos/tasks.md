# Tasks — Header, footer, mobile e estilos

## Compilado do que foi entregue
| Task | Título | O que foi entregue | Camada | Arquivos principais |
|------|--------|--------------------|--------|---------------------|
| PULSO-TASK-077 | Frontend — PublicHeader e LandingFooter | Header com `PulsoBrand`, nav por âncoras (scroll em `/`, `Link` para `/#id` fora dela), toggle Sol/Lua via `useTheme` e CTAs com `activeAuth`; footer com `id="roadmap"`, colunas de `FOOTER_LINKS`, ícones sociais e copyright. `LandingHeader.jsx` apenas reexporta o `PublicHeader`. | Web | `Codigo/Pulso/web/src/components/features/landing/PublicHeader.jsx`, `Codigo/Pulso/web/src/components/features/landing/LandingFooter.jsx`, `Codigo/Pulso/web/src/components/features/landing/LandingHeader.jsx`, `Codigo/Pulso/web/src/components/layouts/AuthLayout/AuthLayout.jsx` |
| PULSO-TASK-078 | Frontend — seção mobile e phone mockup | `LandingMobile` com links `href` + `download` para APK/IPA e nota sobre autorização no iOS; `LandingPhoneHomeShowcase` renderiza mockup de celular com dados fictícios por tema. | Web | `Codigo/Pulso/web/src/components/features/landing/LandingSections.jsx`, `Codigo/Pulso/web/src/components/features/landing/LandingPhoneHomeMockup.jsx` |
| PULSO-TASK-079 | Frontend — landing.css responsivo | Folha de estilos da landing e do preview (`.ldash`), variantes `.dark`, cores por `tone`, botões de download e breakpoints 640px/899px/900px/1024px; importada globalmente. | Web | `Codigo/Pulso/web/src/styles/landing.css`, `Codigo/Pulso/web/src/main.jsx` |
| PULSO-TASK-080 | Frontend — páginas legais e QA (parent oficial: PULSO-FEAT-039) | Parte legal: `TermsOfUse` e `PrivacyPolicy` renderizam `LegalDocumentLayout` com conteúdo de `content/legal/`. A parte de QA está em PULSO-FEAT-039. | Web | `Codigo/Pulso/web/src/pages/LegalDocumentLayout.jsx`, `Codigo/Pulso/web/src/pages/TermsOfUse.jsx`, `Codigo/Pulso/web/src/pages/PrivacyPolicy.jsx`, `Codigo/Pulso/web/src/content/legal/termsOfUse.js`, `Codigo/Pulso/web/src/content/legal/privacyPolicy.js` |

## Cobertura de testes
| Cenário | Teste | Situação |
|---------|-------|----------|
| Scenario 1 | `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` | ⚠️ parcial (itens do menu; scroll sem teste) |
| Scenario 2 | — | ⚠️ lacuna |
| Scenario 3 | — | ⚠️ lacuna |
| Scenario 4 | `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` | ⚠️ parcial |
| Scenario 5 | — | ⚠️ lacuna |
| Scenario 6 | `Codigo/Pulso/web/tests/unit/components/landing/publicHeader.test.jsx` | ⚠️ parcial (menu mobile coberto; breakpoints CSS sem teste) |
| Scenario 7 | `Codigo/Pulso/web/tests/unit/components/landing/landingMobile.test.jsx` | ✅ coberto |

## Divergências entre card e código
- ✅ Corrigido (PULSO-TASK-220): ~~`public/downloads/` não existe: os botões de download apontam para `/downloads/pulso-android.apk` e `/downloads/pulso-ios.ipa`, que não estão no repositório (a TASK-078 pedia criar placeholders se necessário).~~
- ✅ Corrigido (PULSO-TASK-220): ~~O link de IPA contraria a decisão D-012 (iOS não permite sideload livre; depende de conta Apple Developer/TestFlight).~~
- ✅ Corrigido (PULSO-TASK-221): ~~A TASK-079 previa "nav collapse/hamburger em mobile", mas abaixo de 900px a navegação e o link "Entrar" simplesmente somem; no mobile não há CTA "Entrar" na landing (RF-085 atendido só parcialmente em telas pequenas).~~
- ✅ Corrigido (PULSO-TASK-222): ~~Não existe seção "Roadmap": o `id="roadmap"` é o próprio rodapé.~~ "Roadmap" e "Preços" saíram do menu e do rodapé (o `id` do rodapé foi mantido para links antigos).
- Os links de navegação do rodapé são `<a href="#...">` simples (salto sem scroll suave, diferente do header).
- Nas páginas legais, "Voltar ao cadastro" sempre leva a `/register`, mesmo quando o visitante veio do rodapé da landing.
- ✅ Corrigido (PULSO-TASK-222): ~~Links sociais/Comunidade apontam para as homes genéricas (`https://github.com`, `https://instagram.com`, `https://linkedin.com`), não para perfis do Pulso.~~ Removidos até existirem perfis oficiais.
- PULSO-FEAT-038 lista a PULSO-TASK-080 como sub-issue, mas o `parent` da task é PULSO-FEAT-039.

## Correções registradas (PULSO-EPIC-016)

Achados desta spec com correção registrada no relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`:

- PULSO-TASK-220 (PRD-05) — Corrigir os botões de download do app — ✅ corrigido: o botão Android só aparece com `VITE_ANDROID_APK_URL` configurada (APK publicado); link e nota de iOS removidos (D-012); sem APK a seção informa que o app está a caminho.
- PULSO-TASK-221 (PRD-06) — Criar o menu mobile da homepage (RF-085) — ✅ corrigido: abaixo de 900px o `PublicHeader` mostra um botão hambúrguer que abre o "Menu mobile" com a navegação e "Entrar" (fecha ao escolher item ou com Escape).
- PULSO-TASK-222 (PRD-07) — Revisar o conteúdo da homepage — ✅ corrigido: rodapé sem links sociais genéricos (coluna Comunidade oculta) e menu/rodapé apontando só para seções existentes.
