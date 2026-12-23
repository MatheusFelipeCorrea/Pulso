---
card_id: "PULSO-TASK-232"
title: "Persistir no banco o uso único do state OAuth e do exchange code"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-084"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
---

# [TASK] Persistir no banco o uso único do state OAuth e do exchange code

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-084 · Complemento dos achados **SEC-08** (PULSO-TASK-169) e **SEC-01** (PULSO-TASK-171) do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

O uso único do `state` do Google Agenda (`statesConsumidos` em `googleCalendarService.js`) e do `exchange` do login Google (`consumedOAuthExchanges` em `authService.js`) ficava em memória. Com mais de uma instância da API, ou após um restart dentro da validade, o mesmo `state`/código podia ser aceito de novo.

## ✅ Critérios de Aceite

- O registro de uso fica na tabela `codigos_uso_unico` (model `CodigoUsoUnico`), gravando só o hash SHA-256 do código
- A gravação é atômica entre instâncias: violação de PK (Prisma `P2002`) significa "já usado" e o fluxo é rejeitado
- Registros expirados são apagados de forma oportunista (no máximo a cada hora, sem bloquear o fluxo)
- Se o banco falhar por outro motivo, o login não cai: volta ao controle em memória e registra aviso no log
- Testes com Prisma mockado cobrindo `P2002`, fallback e ausência do código em texto puro

## 📎 Specs relacionadas

- PULSO-FEAT-003: `Hyperion/.github/plans/specs/PULSO-EPIC-001/PULSO-FEAT-003-google-oauth-2-0/`
- PULSO-FEAT-031: `Hyperion/.github/plans/specs/PULSO-EPIC-006/PULSO-FEAT-031-google-calendar-oauth-e-sincronizacao/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-232

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/services/codigoUsoUnicoService.js` (novo): `consumir(tipo, codigo, expiraEm)` grava `sha256("tipo:codigo")` com `prisma.codigoUsoUnico.create`; `P2002` devolve `false` (já usado); outro erro de banco cai no controle em memória com `logger.warn`; limpeza oportunista com `deleteMany({ expiraEm < agora })` no máximo a cada hora, sem `await`.
- `authService.exchangeOAuthSession` e `googleCalendarService.consumirStateOAuth` (agora `async`) usam o novo serviço; os `Map` antigos ficaram comentados com referência à task. `calendarController.callbackGoogle` passa a aguardar o consumo do `state`.
- Testes: `tests/unit/services/codigoUsoUnicoService.test.js` (novo: hash, `P2002`, concorrência, separação por tipo, fallback, limpeza), `tests/unit/authService.test.js` (reuso em outra instância e fallback), `tests/unit/services/googleCalendarService.test.js` (testes do `state` assíncronos, `P2002` e fallback), `tests/unit/controllers/calendarController.test.js` (rejeição assíncrona do `state`).
- Specs `PULSO-FEAT-003` e `PULSO-FEAT-031` atualizadas (uso único vale entre instâncias).
