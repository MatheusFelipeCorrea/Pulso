# Spec BDD — Seções de marketing e módulos

## Feature: Conteúdo de marketing da homepage

### Scenario 1: Hero com CTA de cadastro
Given um visitante na homepage `/`
When a seção hero é exibida
Then aparecem o badge "100% gratuito · Sem cartão de crédito", o título "O pulso da sua vida financeira." e o subtítulo
And o botão "Começar Grátis" é um link para `/register`
And ao lado é exibido o `LandingDashboardPreview` (com `aria-hidden`), sem nenhuma chamada à API
And não há prova social fictícia (o bloco "+5.000 usuários já confiam no Pulso" com avatares e estrelas foi retirado — PULSO-TASK-222 / PRD-07)
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` › "não exibe números de usuários nem depoimentos fictícios" (⚠️ parcial: CTA e preview sem teste)

### Scenario 2: Botão secundário rola até as funcionalidades
Given um visitante na homepage
When ele clica em "Ver funcionalidades"
Then a página rola suavemente até a seção `id="funcionalidades"`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Grid de módulos com badges
Given um visitante na seção "Tudo que você precisa num só lugar" (`#funcionalidades`)
When os cards de `FEATURES` são renderizados
Then aparecem 8 módulos: Dashboard, Metas, Viagens, IA Insights, Chatbot, Gamificação, Grupos e Calendário
And IA Insights, Chatbot e Gamificação exibem o badge "Em breve" (não há telas `/insights`, `/chatbot` nem `/achievements` no app) e os demais, inclusive Dashboard, não exibem badge (PULSO-TASK-222 / PRD-07)
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` › "selos alinhados ao que existe…"

### Scenario 4: Público-alvo, diferenciais e depoimentos
Given um visitante rolando a homepage
When as seções intermediárias são exibidas
Then `#para-quem` mostra 4 personas (Estagiários, CLT, PJ & Freelancers, Pessoa Física), cada uma com tag e ícone
And `#diferenciais` mostra 6 benefícios com ícone de check, só de funcionalidades existentes (itens de IA, gamificação e relatórios comentados; "Dark mode lindo" virou "Modo claro e escuro")
And a seção de depoimentos fictícios ("O que nossos usuários dizem") não é exibida (PULSO-TASK-222 / PRD-07)
- **Evidência:** `Codigo/Pulso/web/tests/unit/components/landing/landingContent.test.jsx` (⚠️ parcial: personas sem teste)

### Scenario 5: Persona com ícone desconhecido
Given um item de `AUDIENCE` com `icon` que não existe no mapa `AUDIENCE_ICONS`
When a seção `#para-quem` é renderizada
Then o card usa o ícone padrão `UserRound`, sem erro de renderização
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 6: CTA final
Given um visitante no fim da página
When a seção `#precos` é exibida
Then aparecem "Comece agora a ter pulso firme nas suas finanças." e o link "Criar Conta Grátis →" para `/register`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado
