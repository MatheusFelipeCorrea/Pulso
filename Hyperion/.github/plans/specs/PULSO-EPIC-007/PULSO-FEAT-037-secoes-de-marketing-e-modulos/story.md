# Seções de marketing e módulos

- **Card:** PULSO-FEAT-037 · **Épico:** PULSO-EPIC-007 · **Sprint:** não definida
- **Tipo da spec:** retroativa (gerada a partir do código entregue)
- **Requisitos:** RF-086 (e RF-085 nos CTAs de cadastro)

## User Story
Como visitante da homepage, quero ver o que o Pulso oferece (módulos, público, diferenciais e depoimentos) e um preview do produto, para decidir se vale criar uma conta.

## Critérios de Aceite (alto nível)
- [x] Hero com badge "100% gratuito · Sem cartão de crédito", título com gradiente, subtítulo, CTA primário "Começar Grátis" → `/register` e botão secundário "Ver funcionalidades" que rola até `#funcionalidades`
- [x] Highlights com 4 destaques (IA, gratuito, privacidade, perfis)
- [x] Features (`#funcionalidades`) com 8 cards: Dashboard, Metas, Viagens, IA Insights, Chatbot, Gamificação, Grupos, Calendário; badges "Em breve" (Dashboard, Chatbot) e "Beta" (IA Insights)
- [x] Audience (`#para-quem`) com 4 personas: Estagiários, CLT, PJ & Freelancers, Pessoa Física
- [x] Benefits (`#diferenciais`) com 8 itens e ícone de check
- [x] Testimonials com 3 depoimentos
- [x] CTA final (`#precos`) com link "Criar Conta Grátis →" para `/register`
- [x] `LandingDashboardPreview`: mock estático de sidebar e dashboard (sem chamada à API)
- [x] Conteúdo centralizado em `landingData.js`

## Fora de Escopo
- Dados reais do usuário (preview e depoimentos são fictícios)
- Seção de preços com planos (o `#precos` é apenas o CTA final)
- Header, footer e seção mobile (PULSO-FEAT-038)
