---
card_id: "PULSO-TASK-174"
title: "Bloquear SSRF na busca de imagem do item de compra (SEC-03)"
status: "Done"
type: "Task"
priority: "Highest"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-085"
due_date: null
board_sync_at: null
categories:
  - "Bug"
  - "Backend"
  - "Cibersegurança"
---

# [TASK] Bloquear SSRF na busca de imagem do item de compra (SEC-03)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-085 · Achado **SEC-03** do relatório `Documentacao/03-Auditorias/Specs Retroativas/2026-12-22-achados.md`.

## 🐞 Problema

`resolver-imagem` e o auto-resolve fazem `fetch` no servidor de qualquer URL http/https, sem bloquear hosts internos.

## ✅ Critérios de Aceite

- Só `http(s)`, com bloqueio de loopback, redes privadas e link-local (inclusive após resolver o DNS)
- Limite de redirecionamentos e de tamanho da resposta
- Testes cobrem URLs internas

## 📎 Specs relacionadas

- PULSO-FEAT-055: `Hyperion/.github/plans/specs/PULSO-EPIC-010/PULSO-FEAT-055-imagens-do-item-de-compra/`

## ✅ Definition of Done

- Correção com teste automatizado cobrindo o cenário
- Spec relacionada atualizada (cenário e seção "Correções registradas")
- Lint e testes verdes (`npm run lint` / `npm test`)
- Commit em `fix/achados-specs-retroativas` referenciando PULSO-TASK-174

## 📋 Resumo

### ✅ Entregue
- `Codigo/Pulso/api/src/services/purchaseItemImageService.js`: adicionada validação SSRF (`assertSafeExternalUrl`, `isBlockedIp`, `safeFetch` e `readTextWithLimit`/`readJsonWithLimit`) exigindo esquema `http/https`, bloqueando hosts internos e IPs privados/loopback/link-local/CGNAT/metadata (IPv4 e IPv6, inclusive após `dns.promises.lookup`), tratando redirecionamentos manualmente com revalidação em cada salto (limite de 4) e aplicando limites de tempo (9 s) e tamanho de resposta (2 MB texto/JSON, 10 MB probe de imagem).
- `Codigo/Pulso/api/src/services/purchasePlanningService.js`: impedido fallback para `imagemInformada` quando bloqueada por política SSRF e sanitizado retorno de `resolverImagemPreview`.
- `Codigo/Pulso/api/tests/unit/services/purchaseItemImageService.test.js`: testes cobrindo IPs internos/metadata, esquemas inválidos, DNS apontando para rede privada, redirecionamento para metadata, excesso de redirecionamentos, resposta acima do limite e extração válida de `og:image`.
- Spec `PULSO-FEAT-055` (`spec.bdd.md` e `tasks.md`) atualizada.
