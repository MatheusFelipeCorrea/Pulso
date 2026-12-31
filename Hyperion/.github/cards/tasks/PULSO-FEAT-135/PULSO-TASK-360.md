---
card_id: "PULSO-TASK-360"
title: "Tela: Veículos: cadastro e valor FIPE"
status: "Backlog"
type: "Task"
priority: "High"
sprint: null
story_points: null
reporter: null
parent: "PULSO-FEAT-135"
due_date: null
board_sync_at: null
categories:
  - "Frontend"
  - "UX / UI"
---

# [TASK] Tela: Veículos: cadastro e valor FIPE

> **Contexto:** Feature PULSO-FEAT-135 · Épico PULSO-EPIC-023 · site

## 🎨 Protótipo

- Veículos: `telas/Veiculos.dc.html`
- Novo veículo: `telas/VeNovo.dc.html`
- Novo veículo, os custos: `telas/VeNovo2.dc.html`
- Buscar veículo: `telas/VeBusca.dc.html`
- Buscar veículo, ano, km e preço: `telas/VeBusca2.dc.html`
- Quanto vale na FIPE: `telas/VeValor.dc.html`
- Nenhum veículo: `telas/VeVazio.dc.html`
- FIPE fora do ar: `telas/VeFora.dc.html`
- Cadastro com a FIPE fora: `telas/VeForaN.dc.html`
- Veículo vendido: `telas/VeVend.dc.html`
- Garagem (celular): `telas/CelVeiculos.dc.html`
- Novo veículo (celular): `telas/CelVeNovo.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🛠️ Implementação

**Arquivos**

- `Codigo/Pulso/web/src/pages/VehiclesPage.jsx` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/components/features/vehicles/` (NOVO — CRIAR)
- `Codigo/Pulso/web/src/services/vehicleService.js` (NOVO — CRIAR)

**O que fazer**

- Na garagem o veículo anda; o usuário pode parar e a redução de movimento do aparelho é respeitada
- Montar as telas listadas acima com os componentes do épico PULSO-EPIC-028
- Textos iguais aos do protótipo, em português simples

## ✅ Critérios de Aceite

- [ ] Cadastrar pela FIPE, com placa e apelido opcionais — RF-185
- [ ] Ver o valor FIPE atual — RF-186
- [ ] Curva de desvalorização — RF-187
- [ ] Projeção em 12, 24 e 36 meses (segunda fase) — RF-188
- [ ] Aceitar carros e motos, mais de um veículo por usuário, e permitir marcar como vendido — RF-255
- [ ] Avisar todo mês quanto o valor FIPE do veículo mudou — RF-260
- [ ] Buscar veículo zero ou usado por marca, modelo, ano, km e preço, em vez de lista fixa
- [ ] Estados de carregando, vazio, erro e sem internet iguais aos do protótipo
- [ ] Claro e escuro, de 390px a 1440px, sem rolagem lateral
- [ ] Funciona só com o teclado e com leitor de tela
- [ ] Teste de componente das regras da tela

## 🔗 Depende de

- PULSO-TASK-359 — API: Veículos: cadastro e valor FIPE
- PULSO-FEAT-258 — Componentes novos

## 📋 Resumo

### ✅ Concluído
- Protótipo aprovado em 30/12/2026

### ⏳ Pendente
- Implementação e testes
