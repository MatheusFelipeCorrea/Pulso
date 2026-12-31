# Pulso — Frontend

Interface web do **Pulso**, construída com React + Vite, design system próprio e Tailwind CSS v4.

## Documentação completa

Leia **[Documentacao/02-Engenharia/Web/Readme.md](../../../Documentacao/02-Engenharia/Web/Readme.md)** — arquitetura, rotas, estrutura de pastas e como rodar.

(Atalho local: [Documents/Readme.md](./Documents/Readme.md))

Design system: **[src/design-system/README.md](./src/design-system/README.md)**

## Início rápido

```bash
npm install
cp .env.example .env
npm run dev
```

Abre em `http://localhost:5173`. A API deve estar em `http://localhost:3333/api` (ver `.env`).

## O que já funciona

- Autenticação (email/senha, Google OAuth, verificação, reset de senha)
- Layout autenticado (sidebar + mobile drawer)
- **Landing** (`/`) — homepage pública com tema claro/escuro
- **Transações** — listagem, filtros, resumo, CRUD, recorrência, tags, categorias
- **Vale Transporte** — saldo, vendas e usos de passagens (conforme `modoUso`)
- **Orçamento mensal** — limites por categoria, progresso e alertas
- **Calendário financeiro** — visão mensal, lembretes e integração Google Calendar (IA na tela pendente)
- **Dívidas** — empréstimos e cobranças com pagamentos parciais
- **Metas** — CRUD, aportes, progresso e sugestão de aporte mensal
- **Viagens** — planejamento, despesas, moedas, busca de destinos, estimativas de passagem
- **Grupos** — criar/entrar, viagem compartilhada, metas, chat, divisão por pretensão
- **Divisão de Despesas** (`/expense-split`) — rateio e acerto de contas
- **Planejamento de Compra** (`/purchase-planning`) — lista de desejos e prazo estimado
- **Notificações** — sino no layout (orçamento, lembretes, dívidas, grupos, metas)
- Termos de uso e política de privacidade
- Catálogo dos componentes em `/design-system`, só com `npm run dev`

## Testes no navegador

```bash
npm run test:e2e   # acessibilidade, teclado, fotos e velocidade, com dados fixos e sem API
npm run fotos      # refaz as fotos de referência depois de uma mudança visual proposital
```

O CI usa a imagem `mcr.microsoft.com/playwright` na mesma versão do `package.json`. Ao subir a versão do
Playwright, troque nos dois lugares e refaça as fotos. As fotos são feitas em Linux: no Windows, rode dentro
dessa imagem com o Docker, porque a letra é desenhada diferente.
