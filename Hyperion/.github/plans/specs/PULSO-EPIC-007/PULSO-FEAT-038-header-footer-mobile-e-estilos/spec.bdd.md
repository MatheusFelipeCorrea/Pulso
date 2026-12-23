# Spec BDD — Header, footer, mobile e estilos

## Feature: Chrome público, download mobile, páginas legais e responsividade

### Scenario 1: Header na homepage
Given um visitante em `/` com tela de largura ≥ 900px
When o `PublicHeader` é exibido
Then a navegação "Navegação principal" mostra Funcionalidades, Para quem e Diferenciais como botões que rolam suavemente até a seção correspondente ("Preços" e "Roadmap" saíram por não haver essas seções — PULSO-TASK-222 / PRD-07)
And "Entrar" é um link para `/login` e "Começar Grátis" é um link para `/register`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Header nas telas de autenticação
Given um visitante em `/login` (`AuthLayout` com `activeAuth="login"`)
When o `PublicHeader` é exibido
Then os itens de navegação são links para `/#funcionalidades`, `/#para-quem` etc.
And "Entrar" aparece como texto destacado com `aria-current="page"` (não clicável)
And em `/register` (`activeAuth="register"`) o botão "Começar Grátis" fica desabilitado com `aria-current="page"`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Alternar tema claro/escuro
Given um visitante em qualquer página com `PublicHeader`
When ele clica no botão "Modo escuro"
Then `setThemePreference('dark')` é chamado e o botão fica com `aria-pressed="true"` e classe ativa
And os estilos `.dark` da landing são aplicados e o mockup de celular passa a exibir a variante escura
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Rodapé e links externos
Given um visitante no fim da homepage
When o `LandingFooter` é exibido (com `id="roadmap"`)
Then a coluna Navegação tem Funcionalidades, Para quem e Diferenciais (âncoras de seções existentes) e a coluna Recursos tem links para `/design-system` ("Documentação"), `/termos` e `/privacidade`
And a coluna Comunidade e os ícones sociais só aparecem quando houver perfis oficiais do Pulso; os links genéricos (homes do GitHub/Instagram/LinkedIn) foram removidos (PULSO-TASK-222 / PRD-07); quando existirem, abrem em nova aba com `rel="noopener noreferrer"`
And o rodapé exibe "© {ano atual} Pulso. Todos os direitos reservados."
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` › "não há links sociais genéricos", "âncoras do menu e do rodapé apontam para seções existentes da homepage" (⚠️ parcial: copyright sem teste)

### Scenario 5: Páginas legais
Given um visitante
When ele acessa `/termos` (ou `/privacidade`)
Then o `LegalDocumentLayout` exibe o título "Termos de Uso" (ou "Política de Privacidade"), "Última atualização: 31 de maio de 2026", a introdução e as seções numeradas
And o link "Voltar ao cadastro" leva a `/register`, e o rodapé do documento traz o link para o outro documento legal e "Criar conta"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Layout em telas pequenas
Given um visitante com tela de largura < 900px
When ele acessa `/`
Then a navegação por âncoras e o link "Entrar" saem da barra do header, que mostra o toggle de tema, "Começar Grátis" e o botão "Abrir menu" (hambúrguer)
And ao tocar em "Abrir menu" abre o "Menu mobile" com os itens de navegação e "Entrar" (`aria-expanded`); escolher um item ou pressionar Escape fecha o menu (PULSO-TASK-221 / PRD-06 / RF-085)
And a partir de 900px o hambúrguer e o menu mobile ficam ocultos e a navegação volta à barra
And os grids passam a 2 colunas ou 1 coluna (features em 1 coluna abaixo de 640px) e o hero empilha em uma coluna abaixo de 640px
And abaixo de 640px a sidebar do preview do dashboard é ocultada
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/publicHeader.test.jsx` (menu mobile; ⚠️ parcial: breakpoints CSS sem teste automatizado)

### Scenario 7: Download do app Android (PULSO-TASK-220 / PRD-05)
Given um visitante na seção "Leve o Pulso com você"
When o build não informa `VITE_ANDROID_APK_URL` (nenhum APK publicado)
Then não há botão de download e a seção diz que o app Android está a caminho (uso pelo navegador enquanto isso)
And quando `VITE_ANDROID_APK_URL` aponta para o APK publicado (caminho em `public/` ou URL http(s)), aparece só "Baixar para Android" (atributo `download`, versão opcional via `VITE_ANDROID_APK_VERSION`)
And não existe link de IPA nem nota de iOS (D-012: iOS depende de Apple Developer/TestFlight)
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/landingMobile.test.jsx`
- _Antes (corrigido):_ os botões apontavam para `/downloads/pulso-android.apk` e `/downloads/pulso-ios.ipa`, mas `public/downloads/` não existe.
