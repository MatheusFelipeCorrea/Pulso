---
card_id: "PULSO-TASK-260"
title: "Banco curado de perguntas e dicas com tags"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-105"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
  - "Regra de Negócio"
---

# [TASK] Banco curado de perguntas e dicas com tags

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-105. Conteúdo base do quiz e da dica do dia (RF-105), escrito em pt-BR, com linguagem leve e explicação em cada resposta.

## 🛠️ Implementação

### `api/prisma/schema.prisma` + migration (EXISTENTE — MODIFICAR)
- `PerguntaQuiz`: `id`, `codigo` (único), `tema`, `dificuldade` (1–3), `tags` (`String[]`), `enunciado`, `alternativas` (Json, 4 itens), `indiceCorreto`, `explicacao`, `tipo` (`FIXA` | `MODELO`), `modelo` (Json, só para `MODELO`), `ativa`
- `DicaFinanceira`: `id`, `codigo`, `tema`, `tags`, `texto`, `ativa`

### `api/prisma/seeds/quizQuestions.js` e `api/prisma/seeds/financialTips.js` (NOVOS — CRIAR)
- **≥ 180 perguntas** em 12 temas: Orçamento, Reserva de emergência, Dívidas e juros, Cartão de crédito, Benefícios (VA/VR/VT), Metas, Investimentos básicos, Inflação, Consumo consciente, Viagens e câmbio, Finanças em grupo, Golpes e segurança
- Pelo menos 10 por tema; cada pergunta com tags de público (ex.: `tem_divida`, `usa_va_vr`, `tem_meta`, `orcamento_estourado`, `viaja`, `tem_grupo`, `poupa`, `iniciante`)
- **≥ 25 modelos** que usam os dados do usuário, ex.:
  - "Em {mes} você gastou {valor} com {categoria}. Se cortar 20%, quanto economiza por mês?"
  - "Seu VR de {valor} acabou no dia {dia}. Qual estratégia ajuda a fazer ele durar o mês todo?"
  - "Sua meta '{meta}' precisa de {falta} em {meses} meses. Quanto guardar por mês?"
  - Alternativas numéricas geradas a partir da resposta certa (variações plausíveis, sem duplicar)
- **≥ 90 dicas** com as mesmas tags
- Upsert por `codigo` (rodar de novo atualiza o conteúdo e não duplica)

## ✅ Critérios de Aceite

- Teste de validação do banco: 4 alternativas distintas, índice correto válido, explicação não vazia, tema conhecido, sem `codigo` repetido
- Teste de cada modelo com dados de exemplo (sem `{variavel}` sobrando, resposta certa entre as alternativas)
- Conteúdo revisado: sem promessa de rentabilidade e sem recomendação de produto financeiro específico

## 📋 Resumo

### ✅ Concluído
- Seeds de perguntas, dicas e modelos com tags, validados por testes (tema, dificuldade, sem promessa de rentabilidade)

### ⏳ Pendente
- Nada
