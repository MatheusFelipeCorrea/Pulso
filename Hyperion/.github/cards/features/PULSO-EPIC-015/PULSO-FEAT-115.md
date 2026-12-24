---
card_id: "PULSO-FEAT-115"
title: "Lançamento por foto do cupom"
status: "Done"
type: "Feature"
priority: "Medium"
sprint: "Sprint-10"
story_points: null
reporter: null
parent: "PULSO-EPIC-015"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Frontend"
  - "Inteligência Artificial"
  - "Cibersegurança"
  - "Regra de Negócio"
---

# [FEATURE] Lançamento por foto do cupom

> **Contexto:** Sprint-10 · Épico PULSO-EPIC-015. O usuário envia a foto de um cupom ou nota e o chat devolve a prévia da transação.

**Refs:** RF-222 · RN-180 · RN-184

## 📝 Descrição

Como usuário, eu quero tirar foto de um cupom e ver a transação pronta para confirmar, para não digitar nada.

## ✅ Critérios de Aceite

### Cenário 1 — Foto legível
**Dado** uma foto JPEG, PNG ou WebP de até 5 MB,  
**Quando** o usuário envia pelo clipe do chat,  
**Então** o chat devolve a prévia com valor total, data, estabelecimento e categoria sugerida, e só grava ao Confirmar (RN-180).

### Cenário 2 — Foto ilegível ou sem valor
**Então** o chat pede outra foto ou o lançamento por texto, sem inventar valores.

### Cenário 3 — Privacidade
- A imagem é processada **em memória** e descartada: não é salva em disco nem em banco e não vai para os logs (RN-184)
- Texto escrito dentro da imagem é tratado como dado, nunca como instrução

### Cenário 4 — Limites
- Tipo ou tamanho inválido → `400`; limite de 5 envios por minuto por usuário → `429`
- Sem chave Gemini (leitura de imagem exige visão) → `503` com a mensagem "Leitura de cupom indisponível agora; lance por texto"

## 🔗 Sub-issues

- PULSO-TASK-280
- PULSO-TASK-281

## 📋 Resumo

### ✅ Concluído
- Lançamento por foto do cupom, sem guardar a imagem
- Entregue na Sprint-10 (PR #672), com testes de API e Web e verificação manual no navegador
- Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-015/`

### ⏳ Pendente
- Nada
