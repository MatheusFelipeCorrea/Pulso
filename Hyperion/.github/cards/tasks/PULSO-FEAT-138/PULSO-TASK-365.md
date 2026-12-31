---
card_id: "PULSO-TASK-365"
title: "API: Manutenção, documentos e garantias"
status: "Backlog"
type: "Task"
priority: "Medium"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-138"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Banco de Dados"
---

# [TASK] API: Manutenção, documentos e garantias

> **Contexto:** Feature PULSO-FEAT-138 · Épico PULSO-EPIC-023 · API

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/api/src/services/vehicleService.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/controllers/vehicleController.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/routes/vehicleRoutes.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/repositories/vehicleRepository.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/src/schemas/vehicleSchemas.js` (NOVO — CRIAR)
- `Codigo/Pulso/api/prisma/schema.prisma` (EXISTENTE — MODIFICAR)

**O que fazer**

- Cada vencimento cria uma conta ou lembrete no Calendário
- Regras do lado do servidor; a tela só mostra o resultado
- Migration aditiva, com os dados atuais preservados

## ✅ Critérios de Aceite

- [ ] O sistema deve permitir registrar manutenções programadas (ex: troca de óleo a cada X km, revisões) com alerta por quilometragem ou data (RF-193)
- [ ] O sistema deve registrar vencimentos do veículo (IPVA, licenciamento, seguro) e exibi-los no Calendário Financeiro e via lembrete/push (RF-194)
- [ ] O sistema deve sugerir um plano de manutenção editável para carro e para moto (RF-258)
- [ ] O sistema deve registrar a garantia de peças e serviços e avisar antes de vencer (RF-265)
- [ ] O sistema deve registrar a oficina de cada serviço, com a avaliação do usuário (RF-266)
- [ ] O sistema deve avisar o vencimento da CNH e o prazo de desconto de multas (RF-272)
- [ ] O sistema deve reunir os dados de emergência do veículo: seguradora, guincho, apólice e franquia (RF-280)
- [ ] Cada pessoa só lê e altera os próprios dados
- [ ] Entrada validada com Zod e erro com mensagem clara
- [ ] Testes de rota e de serviço, incluindo o caso de erro

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
