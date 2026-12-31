---
card_id: "PULSO-EPIC-023"
title: "Veículos & FIPE"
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
  - "UX / UI"
  - "Banco de Dados"
---

# [EPIC] Veículos & FIPE

> **Contexto:** nada do Módulo 25 existe hoje. A pergunta que o módulo responde: quanto meu carro ou moto custa de verdade, e vale a pena trocar?

**Refs:** RF-185 a RF-197 · RF-252 a RF-280

## ✅ Decidido com o PO

- Carro e moto tratados como iguais desde o começo; caminhões ficam fora
- Desvalorização não é gasto do orçamento; aparece só no custo real
- Litros e quilometragem no abastecimento são opcionais
- A placa serve só como apelido
- No custo real, do financiamento entram só os juros
- A média usa os últimos 12 meses; sem histórico, os valores informados no cadastro
- A manutenção vence pelo que chegar primeiro, km ou data
- Veículo vendido é arquivado, não apagado
- Sem quilometragem atualizada, o alerta usa a data

## ⚠️ Riscos e limites

- O histórico gratuito da FIPE é curto: a projeção compara o mesmo veículo em anos-modelo diferentes
- Mais de um provedor de FIPE, com troca em caso de falha e cache mensal; confirmar os termos de uso antes de implementar
- Sem fonte gratuita e confiável de preços de lojas: o app só abre a busca preenchida
- O IPVA estimado precisa do estado do usuário e de uma tabela de alíquotas mantida à mão

## 🗺️ Fases

1. FEAT-135 → 136 → 137 → 138 → 139 → 140 → 141
2. FEAT-142 e os itens marcados como segunda fase nas demais

Depende do PULSO-EPIC-022 para marcar o veículo em compras no cartão, e do módulo de casal/família para o veículo compartilhado.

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
- Quanto custa de verdade: `telas/VeCustos.dc.html`
- Abasteci: `telas/VeGasto.dc.html`
- Valores escondidos: `telas/VeOculto.dc.html`
- Abastecimentos: `telas/VeUso.dc.html`
- Atualizar quilometragem: `telas/VeKm.dc.html`
- Sem histórico ainda: `telas/VeSemh.dc.html`
- Manutenção e documentos: `telas/VeManut.dc.html`
- Fiz uma manutenção: `telas/VeFiz.dc.html`
- Manutenção atrasada: `telas/VeAtras.dc.html`
- Cartão de emergência: `telas/VeSos.dc.html`
- Colocar telefone: `telas/VeSos2.dc.html`
- Ficha e comprar de novo: `telas/VeFicha.dc.html`
- Comprar de novo: `telas/VeCompra.dc.html`
- Comparar: `telas/VeComp.dc.html`
- Simular troca: `telas/VeTroca.dc.html`
- Vale a pena ter carro?: `telas/VeVale.dc.html`
- A moto, com financiamento: `telas/VeMoto.dc.html`
- Vendi: `telas/VeVender.dc.html`
- Dashboard: `telas/Carteira.dc.html`
- Insights: `telas/Insights.dc.html`
- Viagens e moedas: `telas/Viagens.dc.html`

Como abrir: `node Documentacao/05-Prototipos/Redesign/abrir.mjs`. O protótipo é a referência final do visual e do comportamento.

## 🔗 Sub-issues

- PULSO-FEAT-135 — Veículos: cadastro e valor FIPE
- PULSO-FEAT-136 — Custos e custo real por mês
- PULSO-FEAT-137 — Abastecimento, consumo e quilometragem
- PULSO-FEAT-138 — Manutenção, documentos e garantias
- PULSO-FEAT-139 — Ficha do veículo e comprar de novo
- PULSO-FEAT-140 — Comparar, trocar e financiar
- PULSO-FEAT-141 — Integrações: viagens, dashboard, insights e assistente
- PULSO-FEAT-142 — Dossiê de venda, trabalho e veículo compartilhado
- PULSO-FEAT-276 — Quanto custa ir até lá
