---
card_id: "PULSO-EPIC-016"
title: "Correção dos achados das specs retroativas"
status: "In Progress"
type: "Epic"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: null
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Cibersegurança"
  - "Backend"
  - "Frontend"
  - "Regra de Negócio"
  - "QA / Testes"
---

# [EPIC] Correção dos achados das specs retroativas

> **Contexto:** As specs retroativas da Fase 6 (75 features, 558 cenários) revelaram falhas de segurança, bugs, requisitos não atendidos e lacunas de teste. Este épico registra e acompanha a correção de **todos** os achados, na branch `fix/achados-specs-retroativas` (a partir da `Sprint-9`).

**Relatório:** `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`

## 🎯 Objetivos

- Corrigir os 13 achados de segurança (SEC-01 a SEC-13)
- Corrigir os 25 bugs de código (BUG-01 a BUG-25)
- Atender os 17 pontos de produto e requisitos (PRD-01 a PRD-17)
- Fechar as lacunas de teste e higiene (TST-01 a TST-05)
- Cada correção vem com teste e atualiza a spec relacionada

## 🧭 Ordem de correção

1. Segurança e bugs críticos: SEC-01 a SEC-05, BUG-01, BUG-02, BUG-03
2. Demais segurança, bugs e requisitos
3. Testes e higiene

## 🔗 Sub-issues

- PULSO-FEAT-084
- PULSO-FEAT-085
- PULSO-FEAT-086
- PULSO-FEAT-087
- PULSO-FEAT-088
- PULSO-FEAT-089
- PULSO-FEAT-090
- PULSO-FEAT-091
- PULSO-FEAT-092
- PULSO-FEAT-093
- PULSO-FEAT-094
- PULSO-FEAT-095
- PULSO-FEAT-096
- PULSO-FEAT-097
- PULSO-FEAT-098
- PULSO-FEAT-099

## 📋 Resumo

| Feature | Tema | Tasks |
|---------|------|-------|
| PULSO-FEAT-084 | Segurança — autenticação e sessão | 4 |
| PULSO-FEAT-085 | Segurança — integrações externas e dados | 6 |
| PULSO-FEAT-086 | Grupos — permissões, metas e tempo real | 6 |
| PULSO-FEAT-087 | Banco de dados — migrations | 1 |
| PULSO-FEAT-088 | Transações — recorrência e edição | 5 |
| PULSO-FEAT-089 | Lembretes e Google Agenda | 5 |
| PULSO-FEAT-090 | Divisão de despesas | 4 |
| PULSO-FEAT-091 | Metas financeiras | 5 |
| PULSO-FEAT-092 | Orçamento mensal | 3 |
| PULSO-FEAT-093 | Planejamento de compra | 4 |
| PULSO-FEAT-094 | Dívidas pessoais | 3 |
| PULSO-FEAT-095 | Viagens e moedas | 4 |
| PULSO-FEAT-096 | Dashboard e importação | 3 |
| PULSO-FEAT-097 | Homepage pública | 4 |
| PULSO-FEAT-098 | Mensageria e notificações | 2 |
| PULSO-FEAT-099 | Testes, cards e higiene | 5 |

### ⏳ Pendente
- Corrigir todos os achados
