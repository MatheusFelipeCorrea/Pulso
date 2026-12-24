---
card_id: "PULSO-EPIC-017"
title: "Fases pendentes do plano de dez/2026 (acompanhamento)"
status: "Backlog"
type: "Epic"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Infraestrutura"
  - "Inteligência Artificial"
  - "Regra de Negócio"
---

# [EPIC] Fases pendentes do plano de dez/2026 (acompanhamento)

> **Contexto:** card de acompanhamento para não perder o que falta do plano de dez/2026. As Fases 1, 2, 3 e 6 estão concluídas e o EPIC-016 (correção dos achados das specs) foi integrado ao `dev`. Este card lista o que resta: **release para a `main`**, **Fase 4** e **Fase 5**. Ele não substitui os épicos de cada frente; serve de índice. Ao abrir cada épico/feature, vincule aqui e atualize o resumo.

**Refs:** decisões D-007 a D-010 · RNF-017 a RNF-021 · EPIC-013 · EPIC-015

## ✅ Já entregue (para contexto)

| Fase | Entrega | Situação |
|------|---------|----------|
| 1 | Hyperion v0.3.0, decisões arquiteturais, governança Git | Concluída |
| 2 | Infra $0 isolada (Neon, CloudAMQP, Render, Vercel, Postman) | Concluída |
| 3 | RabbitMQ + WebSocket (EPIC-014) | Concluída, em produção |
| 6 | 75 specs retroativas (558 cenários) | Concluída |
| — | EPIC-016: correção dos 60 achados (tasks 167–238) | Integrada ao `dev` |

## ⏳ Pendências, em ordem

### 0. Release `dev` → `main` (segurada até o PO liberar)

- [ ] Criar branch de backup de produção no Neon antes de tudo
- [ ] Confirmar `BLOB_READ_WRITE_TOKEN` no serviço de produção do Render
- [ ] Abrir PR `dev` → `main` com merge commit
- [ ] Validar o deploy e o banco de produção: migrations `codigos_uso_unico`, coluna `moeda_valor` em `despesas_viagem_grupo` e a limpeza de tabelas do pacote TI5 (`conversas_chat`, `insight_snapshots`, `plano`)
- [ ] Apagar a branch `Sprint-9` depois do release
- [ ] Pontos para o PO validar em `dev` antes da liberação: filtro de mês de transações no fuso de São Paulo, lembrete reativado sempre ressincroniza com o Google Calendar, divisão da viagem de grupo continua em R$

### 1. Fase 4 — IA e módulos de produto

**Base compartilhada (primeiro):**
- [x] `aiProviderRouter` único (D-009, RNF-020): pool de chaves Gemini com rodízio, fallback automático para OpenRouter em `429`, timeout ou `5xx`, e `503` claro quando não houver chave
- [x] Chaves separadas por fluxo: PDF segue em `GEMINI_API_KEY_PDF`; Insights e Chatbot usam o pool novo

**Módulos e requisitos em aberto:**

| Módulo | Frente | Requisitos abertos |
|--------|--------|--------------------|
| 06 | Insights (EPIC-013) | ~~RF-044 a RF-048, RF-107, RF-108, RF-143~~ entregues na Sprint-10; resta **RF-144** (revisão semanal guiada, evolução futura) |
| 06 | Chatbot (EPIC-015) | ~~RF-049 a RF-053~~ entregues na Sprint-10 |
| 02 | Quick-add no Dashboard | ~~RF-139~~ entregue na Sprint-10 |
| 20 | Importação: aprendizado de categoria | RF-159 |
| 10 | Perfil e Configurações | RF-073 a RF-075, RF-077, RF-078, RF-103, RF-104, RF-145 a RF-149 |
| 11 | Gamificação | RF-079 a RF-083, RF-105, RF-106 (em andamento em PULSO-EPIC-019, Sprint-9) |
| 19 | Onboarding | RF-151 a RF-154 |

**Ordem sugerida:** roteador → Insights (tela `/insights`, via fila `event.ai-insights`) → Chatbot → quick-add (RF-139) → módulos 10 e 19.

> O Módulo 09 (Relatórios, RF-067 a RF-072 e RF-205 a RF-208) foi entregue no PULSO-EPIC-018 (Sprint-9). O Módulo 11 (Gamificação) foi adiantado para a Sprint-9 no PULSO-EPIC-019, sem depender do roteador de IA.

**Atenção:**
- Insights e Chatbot serão codificados **do zero**; as tabelas de IA removidas na limpeza do TI5 voltam por migrations novas do repositório
- Testar vazamento de dados entre usuários no prompt do chatbot (RN-123/124)
- Cota gratuita é limitada: cachear respostas e medir uso por provedor

### 2. Fase 5 — Viagens multimodal e módulos novos

> A discutir com o PO antes de abrir features. **App mobile adiado.**

- [ ] **Viagens multimodal (Módulo 05):** RF-198 (voos), RF-199 (ônibus/Buser), RF-200 (trem). Começa por estudo técnico de fontes 100% gratuitas e agregador próprio com cache, antes de mexer em `tripFlightPriceService.js`
- [ ] **Módulo 21 — Cartão de Crédito e Faturas:** RF-161 a RF-168
- [ ] **Módulo 22 — Integrações e Bots:** RF-169 a RF-173
- [ ] **Módulo 23 — Modo Casal/Família:** RF-174 a RF-179 (reaproveita a infraestrutura de Grupos com tipo de espaço `FAMILIA`)
- [ ] **Módulo 24 — PWA e Notificações Push:** RF-180 a RF-184
- [ ] **Módulo 25 — Veículos e FIPE:** RF-185 a RF-197

### 3. Adiado (fora desta rodada)

- App mobile nativo: RF-201 a RF-204 (React Native, login Google nativo, APK na homepage, validação de ID token)

## 🚫 Fora de escopo deste card

- Implementar qualquer item acima. Cada frente ganha seu próprio épico/feature com spec antes do código
- Renumeração de RFs (descartada pelo PO)

## ⚠️ Regras

- Não quebrar nada: o que falhar é comentado, não apagado
- Fluxo Git: feature/fix → `Sprint-N` → `dev` → `main`; release para `main` só quando o PO mandar
- Nenhum segredo no repositório

## 🔗 Sub-issues

- PULSO-EPIC-013 (Insights Inteligentes)
- PULSO-EPIC-015 (Chatbot Financeiro)
- PULSO-EPIC-018 (Relatórios Financeiros) — Done
- PULSO-EPIC-019 (Gamificação) — Done (Sprint-9)
- A criar: módulos 10/19, Viagens multimodal, módulos 21 a 25

## 📋 Resumo

### ✅ Concluído
- Fases 1, 2, 3 e 6, e o EPIC-016 integrado ao `dev`
- Módulo 09 (Relatórios) entregue no EPIC-018, na Sprint-9

### ⏳ Pendente
- Release para a `main`, módulos 10/19 da Fase 4 e Fase 5 (multimodal e módulos 21 a 25); mobile adiado
