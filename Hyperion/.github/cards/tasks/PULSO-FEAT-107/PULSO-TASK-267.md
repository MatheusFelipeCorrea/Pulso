---
card_id: "PULSO-TASK-267"
title: "Módulo opcional na interface, estados, responsividade e testes"
status: "Done"
type: "Task"
priority: "Medium"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-107"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
  - "Acessibilidade"
  - "QA / Testes"
---

# [TASK] Módulo opcional na interface, estados, responsividade e testes

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-107. Acabamento e o interruptor do módulo (onboarding e Configurações vêm depois e reaproveitam o mesmo componente).

## 🛠️ Implementação

### `web/src/components/features/gamification/GamificationToggle.jsx` (NOVO — CRIAR)
- Interruptor "Gamificação ativa" no cabeçalho da tela; ao desligar, confirmação ("Seu progresso fica guardado; o streak recomeça quando você voltar")
- Componente exportável para Configurações e onboarding

### Módulo desligado
- `/achievements` mostra um convite ilustrado com "Ativar gamificação"
- Card "Continue assim!" da sidebar (protótipo) só aparece com o módulo ligado
- Notificações de gamificação deixam de chegar (backend, PULSO-TASK-255)

### Acabamento
- Estados por bloco (carregando, vazio, erro com "Tentar novamente")
- Grid responsivo: 3 colunas → 2 → 1; testado em 1440, 850 e 390 px, claro e escuro
- Placeholders de 0 bytes em `components/features/gamification` apagados; incluir `'gamification'` e `pages/Achievements.jsx` em `web/tests/unit/legacyEmptyFiles.test.js`

### Testes
- `web/tests/unit/pages/achievementsPage.test.jsx` (NOVO — CRIAR): render com dados, módulo desligado, ligar/desligar, erro
- `npx vitest run`, `npm run lint` (0 erros) e `npm run build` verdes

## 📋 Resumo

### ✅ Concluído
- `GamificationToggle` (confirmação ao desligar), `GamificationDisabled`, CSS responsivo/tema escuro e testes Vitest da página, dos blocos e dos utilitários

### ⏳ Pendente
- Nada
