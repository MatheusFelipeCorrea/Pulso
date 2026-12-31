---
card_id: "PULSO-EPIC-026"
title: "Aplicativo Mobile"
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
  - "Regra de Negócio"
---

# [EPIC] Aplicativo Mobile

> **Contexto:** Aplicativo Android em React Native com Expo, completo como o site, sobre a mesma API e o mesmo banco, com offline e leitura de notificações de bancos e vales.

**Refs:** RF-180 · RF-183 · RF-184 · RF-201–204 · RF-313 · RF-722–778

## 📏 Decisões

- Só Android, baixado pelo site; sem lojas e sem conta de desenvolvedor no Google.
- Notificação lida vira pendente, que só mexe no saldo depois de confirmado.
- Offline: consultar tudo o que foi sincronizado e lançar despesas e receitas.
- Suspeita de repetição: entre notificações de apps diferentes junta sozinho; entre lançamento manual e site, pergunta.

**Propostas a confirmar:** janela de 2 minutos para juntar avisos; dois avisos do mesmo app contam como duas compras; itens ignorados aparecem no histórico só com motivo e hora, sem conteúdo.

## 🎨 Protótipo

- Pulso no celular: `telas/Celular.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

**Decisões do protótipo (30/12/2026)**

- Sem lojas de aplicativos; telas iguais às versões de celular do protótipo

## 🔗 Sub-issues

- PULSO-FEAT-242
- PULSO-FEAT-243
- PULSO-FEAT-244
- PULSO-FEAT-245
- PULSO-FEAT-246
- PULSO-FEAT-247
- PULSO-FEAT-248
- PULSO-FEAT-249

## 📋 Resumo

### ✅ Concluído
- A API já aceita token no cabeçalho

### ⏳ Pendente
- Codar o que o protótipo aprovado em 30/12/2026 trouxe (features em Backlog)
- Ondas: dia a dia, notificações, controle, juntos, o resto
- Primeiro FEAT-242 a 244, depois 245 e 246
- Coletar textos reais de notificação
