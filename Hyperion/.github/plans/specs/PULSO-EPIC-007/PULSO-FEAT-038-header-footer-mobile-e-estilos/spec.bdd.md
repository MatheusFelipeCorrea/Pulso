# Spec BDD — Header, footer, mobile e estilos

## Feature: Chrome público, download mobile, páginas legais e responsividade

### Scenario 1: Header na homepage
Given um visitante em `/` com tela de largura ≥ 900px
When o `PublicHeader` é exibido
Then a navegação "Navegação principal" mostra Funcionalidades, Para quem, Diferenciais, Preços e Roadmap como botões que rolam suavemente até a seção correspondente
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
Then a coluna Recursos tem links para `/design-system` ("Documentação"), `/termos` e `/privacidade`
And os links de Comunidade e os ícones sociais abrem em nova aba com `rel="noopener noreferrer"`
And o rodapé exibe "© {ano atual} Pulso. Todos os direitos reservados."
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 5: Páginas legais
Given um visitante
When ele acessa `/termos` (ou `/privacidade`)
Then o `LegalDocumentLayout` exibe o título "Termos de Uso" (ou "Política de Privacidade"), "Última atualização: 31 de maio de 2026", a introdução e as seções numeradas
And o link "Voltar ao cadastro" leva a `/register`, e o rodapé do documento traz o link para o outro documento legal e "Criar conta"
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: Layout em telas pequenas
Given um visitante com tela de largura < 900px
When ele acessa `/`
Then a navegação por âncoras e o link "Entrar" do header ficam ocultos (`display: none`), restando o toggle de tema e "Começar Grátis"
And os grids passam a 2 colunas ou 1 coluna (features em 1 coluna abaixo de 640px) e o hero empilha em uma coluna abaixo de 640px
And abaixo de 640px a sidebar do preview do dashboard é ocultada
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 7: Download do app sem arquivo publicado
Given um visitante na seção "Leve o Pulso com você"
When ele clica em "Baixar para Android" (`/downloads/pulso-android.apk`, atributo `download`) ou "Baixar para iOS" (`/downloads/pulso-ios.ipa`)
Then o navegador tenta baixar o arquivo
And como a pasta `Codigo/Pulso/web/public/downloads/` não existe no repositório, o download não entrega o app (404 ou fallback da SPA, conforme o servidor)
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
