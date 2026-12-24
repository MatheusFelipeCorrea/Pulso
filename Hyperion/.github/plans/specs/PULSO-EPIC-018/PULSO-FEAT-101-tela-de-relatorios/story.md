# Tela de Relatórios (/reports)

## Discovery
Épico: `PULSO-EPIC-018` (Relatórios Financeiros) · Card: `PULSO-FEAT-101` · API consumida: `PULSO-FEAT-100` (`GET /api/reports/resumo`, `/categorias/:id`).

## User Story
Como usuário do Pulso,
quero uma tela de relatórios com filtro de período e blocos de análise (comparativo, fluxo, saldo, recursos, maiores gastos, métricas e categoria),
para entender minha evolução financeira sem montar planilha.

## Acceptance Criteria (high-level)
- [x] Abre no **mês atual**; trocar o período recarrega todos os blocos e fica na URL (`?periodo=&mes=&ano=`)
- [x] Filtro com abas (Mês, 3M, 6M, 12M, Ano), setas de navegação e grade de meses/anos
- [x] Cada bloco tem carregamento, vazio ("Sem movimentações neste período.") e erro com "Tentar novamente"
- [x] Variações com seta e cor: receita subindo = verde; despesa subindo = vermelho; saldo pela direção
- [x] "Ver todos" abre `/transactions` com as despesas do período
- [x] Funciona nos temas claro e escuro, com layout de 3 colunas (desktop), 2 (tablet) e 1 (celular)
- [x] Acessível: título (heading) por bloco, gráficos com resumo textual (`aria-label`), controles com rótulo
- [ ] Exportar PDF/Excel/CSV (fora desta feature: `PULSO-FEAT-102`)

## Out of Scope
- Exportação (PDF, Excel, CSV) — `PULSO-FEAT-102`
- Gráfico de pizza por categoria (decisão do PO: removido)
- App mobile (adiado)
