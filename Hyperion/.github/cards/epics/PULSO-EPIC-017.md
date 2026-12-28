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

> **Contexto:** card de acompanhamento do plano de dez/2026. Atualizado em **28/12/2026**. As Fases 1, 2, 3 e 6 estão concluídas. Relatórios, Gamificação e o recorte de IA da Fase 4 (roteador, Insights, Chatbot e lançamento rápido) também. Este card lista o que resta: **correções da Sprint-10 ainda fora da `dev`**, **resto da Fase 4**, **Fase 5** e **release para a `main`**. Ele não substitui os épicos de cada frente; serve de índice. Ao abrir cada épico/feature, vincule aqui e atualize o resumo.

**Refs:** decisões D-007 a D-013 · RNF-017 a RNF-021 · EPIC-013 · EPIC-015 · Roadmap em `Documentacao/01-Produto/Roadmap/Roadmap.md`

## ✅ Já entregue (para contexto)

| Fase | Entrega | Situação |
|------|---------|----------|
| 1 | Hyperion v0.3.0, decisões arquiteturais, governança Git | Concluída |
| 2 | Infra $0 isolada (Neon, CloudAMQP, Render, Vercel, Postman) | Concluída |
| 3 | RabbitMQ + WebSocket (EPIC-014) | Concluída, em produção na `main` |
| 6 | 75 specs retroativas (558 cenários) | Concluída |
| — | EPIC-016: correção dos 60 achados (tasks 167–238) | Integrada ao `dev` |
| — | Relatórios (EPIC-018) e Gamificação (EPIC-019) | Entregues na Sprint-9, já na `dev` |
| 4 | Roteador de IA, Insights (EPIC-013), Chatbot (EPIC-015) e quick-add RF-139 | Entregues na Sprint-10 e mergeados na `dev` pelo [PR #674](https://github.com/MatheusFelipeCorrea/Pulso/pull/674) |

## ⏳ Pendências, em ordem

### 0. Correções da Sprint-10 ainda fora da `dev`

O code-review da Sprint-10 (50 achados) foi aplicado no commit `122988ad`, que está só em `origin/Sprint-10`. A `dev` tem a Sprint-10 **sem** essas correções.

- [ ] Abrir o PR da `Sprint-10` para a `dev` com as correções do code-review
- [ ] Mergear só com CI verde e autorização do PO

### 1. Resto da Fase 4 — fora do recorte de IA

Decisão do PO em 24/12/2026: a Fase 4 desta rodada ficou só em roteador + Insights + Chatbot + quick-add. Perfil/Configurações, Onboarding e RF-159 ficaram de fora e continuam abertos.

| Módulo | Frente | Requisitos abertos |
|--------|--------|--------------------|
| 10 | Perfil e Configurações | RF-073 a RF-075, RF-077, RF-103, RF-104, RF-145 a RF-149. `/profile` e `/settings` ainda abrem a tela em desenvolvimento. RF-076 (tema) e RF-078 (interruptor da gamificação) já estão entregues |
| 19 | Onboarding | RF-151 a RF-154 |
| 20 | Importação: aprendizado de categoria | RF-159 |
| 06 | Insights | RF-144 (revisão semanal guiada), evolução futura |

> Relatórios e Gamificação saíram desta lista: EPIC-018 e EPIC-019 estão Done. A IA do quiz e do desafio mensal continua desligada, como evolução opcional.

### 2. Fase 5 — Viagens multimodal e módulos novos

> A discutir com o PO antes de abrir features. **App mobile adiado.**

- [ ] **Viagens multimodal (Módulo 05):** RF-198 (voos), RF-199 (ônibus/Buser), RF-200 (trem). Começa por estudo técnico de fontes 100% gratuitas e agregador próprio com cache, antes de mexer em `tripFlightPriceService.js`
- [ ] **Módulo 21 — Cartão de Crédito e Faturas:** RF-161 a RF-168
- [ ] **Módulo 22 — Integrações e Bots:** RF-169 a RF-173 (Telegram e Discord; WhatsApp descartado)
- [ ] **Módulo 23 — Modo Casal/Família:** RF-174 a RF-179 (reaproveita a infraestrutura de Grupos com tipo de espaço `FAMILIA`)
- [ ] **Módulo 24 — PWA e Notificações Push:** RF-180 a RF-184
- [ ] **Módulo 25 — Veículos e FIPE:** RF-185 a RF-197

### 3. Release `dev` → `main` (segurado até o PO liberar)

A `main` ainda está no release da Fase 3 ([PR #622](https://github.com/MatheusFelipeCorrea/Pulso/pull/622)). Relatórios, Gamificação e a Fase 4 de IA estão na `dev` e ainda não foram para produção.

- [ ] Criar branch de backup de produção no Neon antes de tudo
- [ ] Confirmar `BLOB_READ_WRITE_TOKEN` no serviço de produção do Render
- [ ] Abrir PR `dev` → `main` com merge commit
- [ ] Validar o deploy e o banco de produção, incluindo as migrations da Sprint-9 e da Sprint-10 (`gamificacao_motor`, `gamificacao_conquistas_quiz_desafios`, `insights_mensais`, `insights_acoes_conversas_chat`)
- [ ] Apagar as branches `Sprint-9` e `Sprint-10` depois do release

### 4. Adiado (fora desta rodada)

- App mobile nativo: RF-201 a RF-204 (React Native, login Google nativo, APK na homepage, validação de ID token)

## 🚫 Fora de escopo deste card

- Implementar qualquer item acima. Cada frente ganha seu próprio épico/feature com spec antes do código
- Renumeração de RFs (descartada pelo PO)

## ⚠️ Regras

- Não quebrar nada: o que falhar é comentado, não apagado
- Fluxo Git: feature/fix → `Sprint-N` → `dev` → `main`; release para `main` só quando o PO mandar
- Nenhum segredo no repositório

## 🔗 Sub-issues

- PULSO-EPIC-013 (Insights Inteligentes) — Done
- PULSO-EPIC-015 (Chatbot Financeiro) — Done
- PULSO-EPIC-018 (Relatórios Financeiros) — Done
- PULSO-EPIC-019 (Gamificação) — Done (Sprint-9)
- A criar: módulos 10/19, RF-159, Viagens multimodal, módulos 21 a 25

## 📋 Resumo

### ✅ Concluído
- Fases 1, 2, 3 e 6, e o EPIC-016 integrado ao `dev`
- Relatórios (EPIC-018) e Gamificação (EPIC-019) na Sprint-9
- Recorte de IA da Fase 4 na Sprint-10, mergeado na `dev` pelo PR #674

### ⏳ Pendente
- Correções do code-review da Sprint-10 (`122988ad`) ainda fora da `dev`
- Resto da Fase 4: Perfil/Configurações, Onboarding, RF-159 e RF-144 (evolução futura)
- Fase 5: multimodal e módulos 21 a 25
- Release para a `main`; mobile adiado
