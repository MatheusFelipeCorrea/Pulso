# Spec BDD — Seções de marketing e módulos

## Feature: Conteúdo de marketing da homepage

### Scenario 1: Hero com CTA de cadastro
Given um visitante na homepage `/`
When a seção hero é exibida
Then aparecem o badge "100% gratuito · Sem cartão de crédito", o título "O pulso da sua vida financeira." e o subtítulo
And o botão "Começar Grátis" é um link para `/register`
And ao lado é exibido o `LandingDashboardPreview` (com `aria-hidden`), sem nenhuma chamada à API
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 2: Botão secundário rola até as funcionalidades
Given um visitante na homepage
When ele clica em "Ver funcionalidades"
Then a página rola suavemente até a seção `id="funcionalidades"`
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 3: Grid de módulos com badges
Given um visitante na seção "Tudo que você precisa num só lugar" (`#funcionalidades`)
When os cards de `FEATURES` são renderizados
Then aparecem 8 módulos: Dashboard, Metas, Viagens, IA Insights, Chatbot, Gamificação, Grupos e Calendário
And Dashboard e Chatbot exibem o badge "Em breve", IA Insights exibe "Beta" e os demais não exibem badge
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Público-alvo, diferenciais e depoimentos
Given um visitante rolando a homepage
When as seções intermediárias são exibidas
Then `#para-quem` mostra 4 personas (Estagiários, CLT, PJ & Freelancers, Pessoa Física), cada uma com tag e ícone
And `#diferenciais` mostra 8 benefícios com ícone de check
And a seção "O que nossos usuários dizem" mostra 3 depoimentos com 5 estrelas, iniciais, nome e papel
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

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
