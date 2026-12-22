# Header, footer, mobile e estilos

- **Card:** PULSO-FEAT-038 · **Épico:** PULSO-EPIC-007 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-085, RF-087

## User Story
Como visitante, quero um cabeçalho e rodapé consistentes entre homepage, login e cadastro, alternar tema claro/escuro, baixar o app mobile e ler os documentos legais, para navegar com clareza em qualquer tamanho de tela.

## Critérios de Aceite (alto nível)
- [x] `PublicHeader` com navegação por âncoras (botões de scroll em `/`, links `/#secao` nas demais rotas), toggle de tema claro/escuro e CTAs "Entrar"/"Começar Grátis"
- [x] Prop `activeAuth` (`'login' | 'register' | null`) destaca a ação da tela atual; usado por `AuthLayout` em login, cadastro e fluxos de senha/e-mail
- [x] `LandingFooter` com `id="roadmap"`, colunas Navegação/Recursos/Comunidade, ícones sociais e copyright com ano corrente
- [x] `LandingMobile` com botões de download Android (.apk) e iOS (.ipa) vindos de `APP_DOWNLOADS` e nota sobre autorização no iOS
- [x] `LandingPhoneHomeShowcase` com mockup de celular que acompanha o tema atual
- [x] `/termos` e `/privacidade` renderizados via `LegalDocumentLayout`
- [x] `landing.css` importado globalmente em `main.jsx`, com variantes `.dark`, cores por `tone` e breakpoints (640px, 899/900px, 1024px)
- [ ] Arquivos de download existentes em `public/downloads/` (a pasta não existe; links quebrados)
- [ ] Menu colapsável/hambúrguer no mobile (abaixo de 900px a navegação e o link "Entrar" do header ficam ocultos)

## Fora de Escopo
- Distribuição por lojas (Google Play/App Store) — ver decisão D-012
- Conteúdo jurídico revisado por advogado (textos estáticos em `content/legal/`)
