---
card_id: "PULSO-TASK-238"
title: "Zerar os erros de lint do web e ativar o lint da API"
status: "In Progress"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-099"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "Backend"
---

# [TASK] Zerar os erros de lint do web e ativar o lint da API

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-099 · Higiene de CI: deixar o lint confiável sem mudar o comportamento do produto.

## 🐞 Problema

- **Web (`Codigo/Pulso/web`):** `npm run lint` acusava 177 problemas pré-existentes (164 erros e 13 avisos), a maioria das regras `react-hooks/*` do React Compiler (`set-state-in-effect`, `refs`, `static-components`, `preserve-manual-memoization`, `immutability`), além de `no-unused-vars`, `react-refresh/only-export-components`, `no-undef` em arquivos de configuração Node, `no-constant-binary-expression` e `no-unsafe-finally`. Com o lint sempre vermelho, erros novos passam despercebidos.
- **API (`Codigo/Pulso/api`):** `eslint.config.js` estava vazio, então `npm run lint` (`eslint .`) não verificava nada.

## ✅ Critérios de Aceite

- `npm run lint` do web sai com 0 erros (avisos podem permanecer)
- `npm run lint` da API verifica `src`, `scripts`, `prisma` e `tests` com uma config flat mínima e sai com 0 erros
- Correções mecânicas e seguras; onde a correção exigiria reescrever lógica de estado, `eslint-disable-next-line` pontual com motivo em pt-BR
- Nenhuma regra desativada globalmente para esconder erros
- `npx vitest run`, `npm run build` (web) e `npx jest` (API) continuam verdes

## 📎 Specs relacionadas

- Não há spec específica (higiene de CI).

## ✅ Definition of Done

- Lint do web e da API com 0 erros
- Suítes de teste e build verdes
- Commits referenciando PULSO-TASK-238

## 📋 Resumo

### ✅ Entregue (web)
- `npm run lint` do web: **177 problemas (164 erros, 13 avisos) → 13 problemas (0 erros, 13 avisos)**.
- `eslint.config.js` do web: `no-unused-vars` passou a ignorar também argumentos com inicial maiúscula (`argsIgnorePattern: '^[A-Z_]'`, mesma convenção já usada em `varsIgnorePattern`). Eram falsos positivos de props renomeadas para componente (`icon: Icon`, `as: Tag`, `as: Component`) usadas só em JSX. Também foram declarados os globais de Node para `vite.config.js`, `playwright.config.js` e `e2e/**`, que rodam no Node e não no navegador.
- Correções mecânicas: imports não usados removidos (`useCallback` em `CreateGroupGoalsModal`, `cn` em `SelectSearch`); parâmetros e funções sem uso prefixados com `_` (`PurchaseItemImagePicker`, `TimePicker`, `MultiSelect`, `tripDestinationDisplay`, `tripWikipediaImage`, `tests/unit/services/api.test.js`); `no-unsafe-finally` em `CalendarPage` (o `return` dentro do `finally` virou `if (!cancelled) { ... }`, com o mesmo efeito).
- **125 `eslint-disable` pontuais**, todos com motivo em pt-BR, sem reescrever lógica:
  - 85 `react-hooks/set-state-in-effect`: efeitos que sincronizam estado com props ou dados carregados; reescrever mudaria o comportamento. Um deles é de arquivo inteiro, em `useTheme.js`: o arquivo usa quebras de linha CR CR LF e o React Compiler reporta a linha deslocada, então a diretiva por linha não casa.
  - 16 `react-hooks/refs`: padrão latest-ref (`toastRef.current = toast` no render) e a ref repassada pelo `Tooltip` ao clonar o filho.
  - 16 `react-refresh/only-export-components`: arquivos que exportam utilitários junto de componentes; afeta só o fast refresh em desenvolvimento.
  - 3 `react-hooks/static-components`: ícones vindos de mapa estático.
  - 2 `react-hooks/preserve-manual-memoization` (cobrindo 6 ocorrências): a memoização manual foi mantida e o React Compiler só pula a otimização.
  - 2 `react-hooks/immutability`: acumulador local do donut e chamada a `recarregarTudo` dentro do callback assíncrono do efeito.
  - 1 `no-constant-binary-expression`: teste de `cn` que simula classes condicionais com valores literais.
- Avisos restantes (13): `react-hooks/exhaustive-deps` (9) e `react-hooks/incompatible-library` (4, `watch()` do React Hook Form). Corrigir as dependências mudaria quando os efeitos disparam, então eles ficaram como estão.
- Testes: `npx vitest run` com 81 arquivos e 332 testes verdes; `npm run build` verde.

### ⏳ Pendente
- API: criar a config flat do ESLint e corrigir os erros apontados.
