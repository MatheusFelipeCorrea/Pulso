---
card_id: "PULSO-TASK-560"
title: "API: Ajustes da importação"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-237"
due_date: null
board_sync_at: null
categories:
  - "Backend"
---

# [TASK] API: Ajustes da importação

> **Contexto:** Feature PULSO-FEAT-237 · Épico PULSO-EPIC-002 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/importService.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/controllers/importController.js` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/parsers/` (EXISTENTE — MODIFICAR)
- `Codigo/Pulso/api/src/schemas/importSchemas.js` (EXISTENTE — MODIFICAR)

**O que fazer**

- Começar pelo leitor de PDF, com o tipo do benefício conferido
- Regras do lado do servidor; a tela só mostra o resultado

## ✅ Critérios de Aceite

- [ ] Uma linha com suspeita de duplicidade deve vir desmarcada, e o usuário decide se ela entra (RF-695)
- [ ] Em arquivos OFX, uma transferência recebida não deve virar despesa (RF-697)
- [ ] O sistema deve reconhecer a codificação do arquivo e preservar os acentos (RF-698)
- [ ] Valores com separador de milhar e sem centavos devem ser interpretados corretamente (RF-699)
- [ ] A importação de arquivos grandes deve ser concluída sem falhar (RF-700)
- [ ] O mapeamento deve aceitar colunas separadas de débito e crédito (RF-702)
- [ ] Antes de enviar um PDF à IA pela primeira vez, o sistema deve avisar o usuário (RF-703)
- [ ] A prévia deve mostrar as linhas que não foram entendidas e o motivo (RF-704)
- [ ] Há um aviso antes do primeiro PDF enviado à IA
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
