# 📋 Pulso — Requisitos do Sistema

Documento de rastreamento de todos os requisitos funcionais e não funcionais do sistema **Pulso**.

> **Última revisão:** **dez/2026** — arquitetura $0 revisada (Front na Vercel + API no Render + Neon branches `main`/`dev` + RabbitMQ 1-fila-por-job com fallback + WebSocket em tempo real + fallback de IA Gemini/OpenRouter) e novos requisitos registrados: **RF-198 a RF-200** (estudo de transporte multimodal gratuito em Viagens: voos, ônibus/Buser e trens), **RF-201 a RF-204** (app mobile React Native, login Google nativo e download do APK na homepage) e **RNF-017 a RNF-021**. **Relatórios (Módulo 09) entregue** com RF-068 reescrito (sem pizza) e novos **RF-205 a RF-208** (gastos por recurso, maiores gastos, métricas rápidas e Excel com abas). **Gamificação (Módulo 11) entregue** (EPIC-019): RF-079, RF-081, RF-082 e RF-106 reescritos, RF-078/080/083/105 concluídos e novos **RF-209 a RF-214** (histórico de XP, vitrine animada, catálogo de 76 conquistas, ranking Brasil, calendário de atividade/"Quase lá"/estatísticas e animação de promoção de elo). **Fase 4 (Insights e Chatbot) entregue** na Sprint-10 (RF-144, revisão semanal guiada, foi removido do escopo em 28/12/2026): novos **RF-215** (conteúdos do YouTube sob pedido no chat) e **RF-216** (lançamento pelo chat com prévia e confirmação). **Ampliação da Fase 4 (24/12/2026):** RF-053 reescrito (conversas estilo ChatGPT guardadas por 30 dias) e novos **RF-217 a RF-227** (excluir conversas, lote e desfazer, ações pelo chat, simulação de compra, atalhos por perfil, foto do cupom, sugestões acionáveis, previsão de fechamento, anomalias e assinaturas, impacto nas metas e resumo semanal).  
> **Protótipo do redesign (30/12/2026):** aprovado e guardado em [05-Prototipos/Redesign](../05-Prototipos/Redesign/README.md), passa a ser a referência final. Novos **RF-820 a RF-943**, cinco módulos novos (26 a 30) e o épico PULSO-EPIC-028 (redesign do front). As tags saem do produto (RF-019 deixa de valer e RF-024 passa a buscar só por descrição quando o código sair), RF-348, RF-469 e RF-763 foram removidos, e nada é lançado sem confirmação (RF-021 passa a gerar pendentes, com o RF-330).  
> Auditoria PO: [03-Auditorias/Product Owner/00-Sumario-Executivo.md](../03-Auditorias/Product%20Owner/00-Sumario-Executivo.md) · Técnico: [Web](../02-Engenharia/Web/Readme.md) · [API](../02-Engenharia/API/Readme.md) · [Banco](../02-Engenharia/API/Database.md) · Kit: [`Hyperion/CLAUDE.md`](../../Hyperion/CLAUDE.md)

---

## 📊 Progresso Geral

| Categoria | Total | Concluídos | Progresso |
|---|---|---|---|
| Requisitos Funcionais | 930 | 174 | ~19% |
| Requisitos Não Funcionais | 21 | 11 | ~52% |
| **Total** | **951** | **185** | **~19%** |

Contagem considera apenas requisitos **100% implementados e utilizáveis**. Módulos com tela placeholder no menu (Perfil/Configurações) e requisitos pendentes em módulos quase prontos (`RF-198–200` em Viagens) constam como **não prontos**.

**Módulos ainda não prontos / planejados:** Perfil e Configurações, Onboarding guiado, Cartão de Crédito e Faturas, Modo Casal/Família, Aplicativo Mobile e **Veículos & FIPE**. O acompanhamento das fases que faltam no plano de dez/2026 está em [PULSO-EPIC-017](../../../Hyperion/.github/cards/epics/PULSO-EPIC-017.md) e no [Roadmap](../Roadmap/Roadmap.md).

**Fora da lista de RF (entregue):** busca global de destinos (GeoNames), estimativas de passagem com ajuste sazonal, integração opcional Duffel/Amadeus, observações na viagem, tema claro/escuro na área autenticada (`UserMenu`).

---

## 📊 Progresso por Módulo

| Módulo | Total | Concluídos | Progresso |
|---|---|---|---|
| 🔐 Autenticação | 16 | 14 | 🟡 |
| 📊 Dashboard | 28 | 9 | 🟡 |
| 💳 Transações | 35 | 13 | 🟡 |
| 🎯 Metas | 29 | 8 | 🟡 |
| 🌍 Viagens e Moedas | 37 | 11 | 🟡 |
| 🤖 Insights | 24 | 12 | 🟡 |
| 💬 Chatbot | 26 | 13 | 🟡 |
| 📅 Lembretes | 27 | 6 | 🟡 |
| 🚌 Vale Transporte | 27 | 6 | 🟡 |
| 📈 Relatórios | 27 | 10 | 🟡 |
| 👤 Perfil e Configurações | 13 | 2 | 🟡 |
| 🎮 Gamificação | 35 | 13 | 🟡 |
| 🏠 Homepage | 31 | 4 | 🟡 |
| 👥 Grupos | 51 | 16 | 🟡 |
| ⚙️ Não Funcionais | 21 | 11 | 🟡 |
| 📊 Orçamento Mensal | 38 | 7 | 🟡 |
| 💸 Divisão de Despesas | 42 | 6 | 🟡 |
| 📅 Calendário Financeiro | 33 | 5 | 🟡 |
| 🤝 Dívidas Pessoais | 33 | 7 | 🟡 |
| 🛒 Planejamento de Compra | 33 | 6 | 🟡 |
| 🚀 Onboarding e primeiros passos | 45 | 0 | ⏳ |
| 📥 Importação de Dados | 33 | 6 | 🟡 |
| 💳 Cartão de Crédito e Faturas | 35 | 0 | ⏳ |
| 👨‍👩‍👧 Modo Casal/Família | 32 | 0 | ⏳ |
| 📱 Aplicativo Mobile e Notificações | 64 | 0 | ⏳ |
| 🚗 Veículos & FIPE | 43 | 0 | ⏳ |
| 💼 Trabalho | 13 | 0 | ⏳ |
| 🛒 Mercado | 10 | 0 | ⏳ |
| 🗓️ Fechar o mês, E se? e Lixeira | 12 | 0 | ⏳ |
| 🧁 Renda extra | 28 | 0 | ⏳ |
| 🌱 Investimentos | 30 | 0 | ⏳ |

**Legenda:** ✅ módulo entregue · 🟡 parcial (UI ou backend incompleto) · ⏳ aguardando prototipação/implementação

> **Dashboard:** `GET /dashboard` + `DashboardPage` — saldos, gráficos, alertas, metas e saúde financeira. Destino pós-login: **`/dashboard`**. Botão **Lançamento rápido** (RF-139) abre o assistente do chatbot.  
> **Importação:** fluxo upload → preview → confirmar (OFX/CSV/XLSX + PDF via Gemini) no modal do dashboard. **RF-159** (aprendizado com os ajustes do usuário) entregue. RF-160 (mapeamento manual de CSV) entregue.

---

## 🔐 Módulo 01 — Autenticação

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-001 | O sistema deve permitir cadastro com email e senha | 🔴 Essencial |
| - [x] | RF-002 | O sistema deve permitir login via Google OAuth 2.0 | 🔴 Essencial |
| - [x] | RF-003 | O sistema deve enviar email de confirmação ao cadastrar com email/senha | 🔴 Essencial |
| - [x] | RF-004 | O sistema deve permitir recuperação de senha via email | 🔴 Essencial |
| - [x] | RF-005 | O sistema deve manter a sessão ativa via token JWT com refresh token | 🔴 Essencial |
| - [x] | RF-006 | O sistema deve permitir logout com invalidação de sessão | 🔴 Essencial |
| - [x] | RF-303 | O login com senha deve usar o email | 🔴 Essencial |
| - [x] | RF-304 | O login com Google deve confirmar a conta de mesmo email | 🔴 Essencial |
| - [x] | RF-305 | O sistema deve registrar o aceite dos termos com data e versão, inclusive no cadastro pelo Google | 🔴 Essencial |
| - [x] | RF-306 | O sistema deve avisar por email quando a senha for redefinida | 🟡 Importante |
| - [x] | RF-307 | O reenvio de verificação não deve revelar se um email tem conta | 🟡 Importante |
| - [x] | RF-308 | Tokens de sessão, verificação e recuperação devem ser guardados apenas como hash | 🔴 Essencial |
| - [x] | RF-309 | Ao pedir recuperação de senha, a conta criada só com Google deve receber um email orientando a entrar com o Google | 🟡 Importante |
| - [ ] | RF-310 | O sistema deve avisar por email sobre acesso em um aparelho novo | 🟡 Importante |
| - [x] | RF-311 | O sistema deve limitar tentativas de login por conta, além do limite por IP | 🟡 Importante |
| - [ ] | RF-312 | O sistema deve oferecer verificação em duas etapas, opcional | 🟢 Desejável |

**Segunda fase:** RF-312.

---

## 📊 Módulo 02 — Dashboard Principal

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-007 | O sistema deve exibir o saldo total disponível do mês corrente | 🔴 Essencial |
| - [x] | RF-008 | O sistema deve exibir saldos separados por tipo de recurso (dinheiro, VA, VR, VT) | 🔴 Essencial |
| - [x] | RF-009 | O sistema deve exibir um gráfico de receitas vs despesas do mês | 🔴 Essencial |
| - [x] | RF-010 | O sistema deve exibir um gráfico de gastos por categoria no dashboard | 🔴 Essencial |
| - [x] | RF-011 | O sistema deve exibir um resumo das últimas transações registradas | 🟡 Importante |
| - [x] | RF-012 | O sistema deve exibir alertas visuais quando o gasto ultrapassar um limite definido | 🟡 Importante |
| - [x] | RF-013 | O sistema deve exibir o progresso resumido das metas ativas | 🟡 Importante |
| - [x] | RF-014 | O sistema deve exibir o score de saúde financeira do usuário | 🟢 Desejável |
| - [x] | RF-139 | O sistema deve exibir um botão de acesso rápido (quick-add) no dashboard que abre o chatbot para registro de transação em linguagem natural | 🟡 Importante |
| - [ ] | RF-314 | Sem dados suficientes, a saúde financeira deve informar isso em vez de exibir uma nota | 🔴 Essencial |
| - [ ] | RF-315 | Um alerta de orçamento fechado deve voltar quando outra categoria atingir o limite ou quando o alerta piorar | 🟡 Importante |
| - [ ] | RF-316 | As metas ativas e a saúde financeira devem considerar todas as metas, mesmo que o painel mostre apenas parte | 🟡 Importante |
| - [ ] | RF-317 | O gráfico por categoria deve incluir "Sem categoria", batendo com o total de despesas | 🟡 Importante |
| - [ ] | RF-318 | O painel deve exibir o saldo do mês e o total acumulado | 🔴 Essencial |
| - [ ] | RF-319 | O painel deve informar quanto o usuário pode gastar por dia até o fim do mês, descontando as contas a vencer | 🟡 Importante |
| - [ ] | RF-320 | O painel deve listar os vencimentos dos próximos 7 dias (dívidas, recorrentes e lembretes), com opção de marcar como pago | 🟡 Importante |
| - [ ] | RF-321 | O painel deve projetar o saldo de fim de mês a partir do ritmo atual | 🟡 Importante |
| - [ ] | RF-322 | O painel deve comparar o gasto do mês com o do mês anterior na mesma data | 🟢 Desejável |
| - [ ] | RF-323 | A saúde financeira deve explicar o que soma e tira pontos e sugerir como melhorar | 🟡 Importante |
| - [ ] | RF-324 | Usuário sem dados deve ver os primeiros passos no lugar de gráficos vazios | 🟡 Importante |
| - [ ] | RF-325 | Clicar em uma categoria do gráfico deve abrir as transações dela no mês | 🟢 Desejável |
| - [ ] | RF-326 | O usuário deve poder esconder e reordenar os blocos do painel | 🟢 Desejável |
| - [ ] | RF-327 | O painel deve exibir a evolução da saúde financeira e do saldo nos últimos meses | 🟢 Desejável |
| - [ ] | RF-328 | O painel deve exibir os destaques do mês, com o que mais mudou em relação ao anterior | 🟢 Desejável |
| - [ ] | RF-329 | O painel deve exibir a fatura do cartão e o acerto da casa apenas a quem usa esses módulos | 🟡 Importante |
| - [ ] | RF-820 | O painel deve mostrar um resumo do dia, com o que vence, quanto dá para gastar e o que mudou | 🟡 Importante |
| - [ ] | RF-821 | O usuário deve poder receber o resumo do dia por notificação, desligado por padrão | 🟢 Desejável |
| - [ ] | RF-822 | O painel deve simular "e se hoje eu gastar", mostrando o efeito no saldo até o salário, sem gravar nada | 🟡 Importante |

**Implementação:** `api/src/services/dashboardService.js` · `web/src/pages/DashboardPage.jsx` · destino pós-login `/dashboard`.

---

## 💳 Módulo 03 — Gestão de Transações

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-015 | O sistema deve permitir registrar receitas informando valor, data, categoria e origem (salário, VA, VR, VT, extra) | 🔴 Essencial |
| - [x] | RF-016 | O sistema deve permitir registrar despesas informando valor, data, categoria e recurso utilizado | 🔴 Essencial |
| - [x] | RF-017 | O sistema deve oferecer categorias padrão (alimentação, transporte, lazer, educação, moradia, saúde, etc.) | 🔴 Essencial |
| - [x] | RF-018 | O sistema deve permitir o usuário criar categorias personalizadas | 🟡 Importante |
| - [x] | RF-019 | O sistema deve permitir adicionar tags livres às transações | 🟢 Desejável |
| - [x] | RF-020 | O sistema deve permitir registrar transações recorrentes com frequência configurável (semanal, mensal, etc.) | 🔴 Essencial |
| - [x] | RF-021 | O sistema deve gerar automaticamente transações recorrentes nas datas programadas | 🔴 Essencial |
| - [x] | RF-022 | O sistema deve permitir editar e excluir transações já registradas | 🔴 Essencial |
| - [x] | RF-023 | O sistema deve permitir filtrar transações por período, categoria, tipo (receita/despesa) e recurso | 🟡 Importante |
| - [x] | RF-024 | O sistema deve permitir buscar transações por descrição ou tag | 🟡 Importante |
| - [x] | RF-025 | O sistema deve impedir que o usuário registre despesas de alimentação usando recurso do tipo VT | 🟡 Importante |
| - [x] | RF-140 | O sistema deve permitir registrar transferência entre recursos (ex: dinheiro → poupança) sem contabilizar como receita ou despesa nos relatórios | 🟡 Importante |
| - [x] | RF-141 | O sistema deve sugerir automaticamente a categoria de uma transação com base no histórico de descrições semelhantes do próprio usuário | 🟡 Importante |
| - [ ] | RF-330 | Lançamentos com data futura, inclusive recorrentes, devem ficar pendentes e não entrar nos saldos até serem confirmados | 🔴 Essencial |
| - [ ] | RF-331 | O usuário deve poder agendar uma conta ou receita futura e confirmar com "paguei" ou "recebi", ajustando valor e data | 🔴 Essencial |
| - [ ] | RF-332 | O usuário deve poder editar uma recorrência, aplicando a "só esta" ou "esta e as próximas" | 🔴 Essencial |
| - [ ] | RF-333 | O sistema deve ter uma tela de recorrentes com próxima data, total por mês e opção de pausar | 🟡 Importante |
| - [ ] | RF-334 | O usuário deve poder duplicar um lançamento | 🟢 Desejável |
| - [ ] | RF-335 | O usuário deve poder selecionar vários lançamentos para mudar a categoria ou excluir | 🟡 Importante |
| - [ ] | RF-336 | O usuário deve poder desfazer uma exclusão | 🟡 Importante |
| - [ ] | RF-337 | A lista de transações deve mostrar a categoria de cada lançamento | 🟡 Importante |
| - [ ] | RF-338 | O usuário deve poder filtrar por faixa de valor | 🟢 Desejável |
| - [ ] | RF-339 | O usuário deve poder mover os lançamentos de uma categoria para outra e excluir a antiga | 🟡 Importante |
| - [ ] | RF-340 | O formulário deve oferecer "salvar e adicionar outra" e lembrar o último recurso usado | 🟢 Desejável |
| - [ ] | RF-341 | Uma recorrência de valor variável deve agendar um valor estimado, corrigido na confirmação | 🟡 Importante |
| - [ ] | RF-342 | A recorrência mensal deve aceitar dia fixo ou enésimo dia útil, com escolha do que fazer quando a data cair em dia não útil | 🟡 Importante |
| - [ ] | RF-343 | O valor e a data de recebimento informados pelo usuário devem gerar a receita a confirmar | 🟡 Importante |
| - [ ] | RF-344 | O usuário deve poder ajustar o saldo de um recurso informando o valor real, sem contar como receita ou despesa | 🟡 Importante |
| - [ ] | RF-345 | O sistema deve avisar sobre um lançamento possivelmente duplicado antes de salvar | 🟡 Importante |
| - [ ] | RF-346 | O usuário deve poder parcelar uma compra sem cartão, com as parcelas agendadas | 🟡 Importante |
| - [ ] | RF-347 | O usuário deve poder registrar reembolso ou estorno, abatendo o gasto original | 🟡 Importante |
| - [ ] | RF-349 | O usuário deve poder criar subcategorias | 🟢 Desejável |
| - [ ] | RF-350 | O usuário deve poder salvar modelos de lançamentos frequentes | 🟢 Desejável |
| - [ ] | RF-351 | O usuário deve poder dividir um lançamento entre várias categorias | 🟢 Desejável |
| - [ ] | RF-352 | O sistema deve sugerir tornar recorrente um gasto que se repete | 🟢 Desejável |

---

## 🎯 Módulo 04 — Metas Financeiras

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-026 | O sistema deve permitir criar metas com nome, valor-alvo, prazo e descrição opcional | 🔴 Essencial |
| - [x] | RF-027 | O sistema deve permitir registrar aportes manuais em cada meta | 🔴 Essencial |
| - [x] | RF-028 | O sistema deve exibir o progresso da meta com barra visual e percentual | 🔴 Essencial |
| - [x] | RF-029 | O sistema deve calcular e sugerir quanto guardar por mês/semana para atingir a meta no prazo | 🟡 Importante |
| - [x] | RF-030 | O sistema deve permitir categorizar metas como curto prazo ou longo prazo | 🟡 Importante |
| - [x] | RF-031 | O sistema deve permitir pausar, editar e concluir metas | 🟡 Importante |
| - [x] | RF-032 | O sistema deve notificar quando uma meta for atingida | 🟢 Desejável |
| - [x] | RF-142 | O sistema deve oferecer uma meta especial de "Reserva de Emergência", sugerindo o valor-alvo com base em X meses do gasto médio mensal do usuário | 🟡 Importante |
| - [ ] | RF-353 | O aporte deve tirar o valor do disponível e mantê-lo como guardado; dinheiro que já estava guardado pode ser marcado assim, sem mudar o saldo | 🔴 Essencial |
| - [ ] | RF-354 | A sugestão de reserva de emergência deve usar apenas os meses com histórico e informar quantos foram | 🔴 Essencial |
| - [ ] | RF-355 | O usuário deve poder retirar valor de uma meta informando o motivo, sem perder o histórico | 🟡 Importante |
| - [ ] | RF-356 | O usuário deve poder definir a prioridade entre as metas | 🟡 Importante |
| - [ ] | RF-357 | O usuário deve poder programar aportes, inclusive quando o salário cair, para confirmar | 🟡 Importante |
| - [ ] | RF-358 | A meta deve indicar se está no ritmo ou atrasada e oferecer aumentar o aporte ou mudar o prazo | 🟡 Importante |
| - [ ] | RF-359 | O sistema deve simular quando a meta será atingida conforme o valor guardado por mês | 🟡 Importante |
| - [ ] | RF-360 | O sistema deve avisar quando as metas somadas pedirem mais do que costuma sobrar | 🟡 Importante |
| - [ ] | RF-361 | No fim do mês, o sistema deve sugerir como distribuir a sobra entre as metas | 🟢 Desejável |
| - [ ] | RF-362 | O sistema deve comemorar os marcos de 25%, 50% e 75% | 🟢 Desejável |
| - [ ] | RF-363 | O usuário deve poder anotar onde o dinheiro da meta está guardado | 🟢 Desejável |
| - [ ] | RF-364 | O sistema deve oferecer modelos de meta (viagem, carro, curso, casa) | 🟢 Desejável |
| - [ ] | RF-365 | O usuário deve poder transferir valor entre metas | 🟡 Importante |
| - [ ] | RF-366 | Ao realizar o objetivo, o usuário deve poder registrar a despesa usando o valor guardado | 🔴 Essencial |
| - [ ] | RF-367 | O usuário deve poder guardar acima do valor-alvo | 🟡 Importante |
| - [ ] | RF-368 | O usuário deve poder criar meta sem prazo | 🟡 Importante |
| - [ ] | RF-369 | O usuário deve poder registrar o rendimento do dinheiro guardado | 🟢 Desejável |
| - [ ] | RF-370 | O usuário deve poder escolher uma imagem de capa para a meta | 🟢 Desejável |
| - [ ] | RF-371 | O sistema deve sugerir guardar o troco do arredondamento dos gastos | 🟢 Desejável |
| - [ ] | RF-372 | O sistema deve oferecer desafios de economia ligados à gamificação | 🟢 Desejável |
| - [ ] | RF-373 | Ao excluir uma meta com dinheiro guardado, o sistema deve perguntar o destino do valor (devolver ao disponível, registrar como despesa ou dar baixa) e mostrar o efeito no saldo antes de confirmar | 🔴 Essencial |

---

## 🌍 Módulo 05 — Viagens e Simulador de Moedas

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-033 | O sistema deve exibir cotações atualizadas das principais moedas (USD, EUR, GBP, ARS, etc.) | 🔴 Essencial |
| - [x] | RF-034 | O sistema deve permitir converter um valor em BRL para qualquer moeda disponível e vice-versa | 🔴 Essencial |
| - [x] | RF-035 | O sistema deve exibir gráfico de histórico de cotação de uma moeda selecionada | 🟡 Importante |
| - [x] | RF-036 | O sistema deve permitir salvar moedas favoritas para acesso rápido | 🟢 Desejável |
| - [x] | RF-037 | O sistema deve permitir criar um planejamento de viagem com nome do destino, moeda local e data prevista | 🔴 Essencial |
| - [x] | RF-038 | O sistema deve permitir adicionar pretensões de gastos por categoria dentro da viagem (transporte, hospedagem, alimentação, passeios, compras) | 🔴 Essencial |
| - [x] | RF-039 | O sistema deve calcular o custo total da viagem somando todas as pretensões cadastradas | 🔴 Essencial |
| - [x] | RF-040 | O sistema deve converter o custo total da viagem para BRL com base na cotação atual da moeda do destino (as pretensões são digitadas na moeda do destino; ver RN-070) | 🔴 Essencial |
| - [x] | RF-041 | O sistema deve permitir editar e remover pretensões individuais dentro da viagem | 🟡 Importante |
| - [x] | RF-042 | O sistema deve permitir criar múltiplas viagens simultâneas | 🟡 Importante |
| - [x] | RF-043 | O sistema deve vincular uma viagem a uma meta financeira existente para acompanhar o progresso | 🟢 Desejável |
| - [ ] | RF-198 | O sistema deve consultar e listar opções reais de voos baratos e seguros para o destino e datas da viagem por meio de API 100% gratuita ou agregador próprio *(em estudo técnico)* | 🟡 Importante |
| - [ ] | RF-199 | O sistema deve consultar e listar rotas e tarifas reais de ônibus rodoviários e fretamento (ex.: Buser/rodoviárias) por meio de API 100% gratuita ou serviço próprio *(em estudo técnico)* | 🟡 Importante |
| - [ ] | RF-200 | O sistema deve consultar e listar opções e tarifas de trem para destinos atendidos por malha ferroviária por meio de fonte 100% gratuita ou serviço próprio *(em estudo técnico)* | 🟢 Desejável |
| - [ ] | RF-374 | O usuário deve poder editar uma viagem cuja data já passou | 🔴 Essencial |
| - [ ] | RF-375 | A viagem deve passar por planejando, em andamento e concluída, com resumo final; concluídas não somam no total planejado | 🟡 Importante |
| - [ ] | RF-376 | A fonte de preços da Amadeus, desativada, deve ser removida ou substituída | 🔴 Essencial |
| - [ ] | RF-377 | O usuário deve poder informar data de volta e número de viajantes, com valores por pessoa e por dia | 🔴 Essencial |
| - [ ] | RF-378 | O usuário deve poder ligar gastos reais à viagem e comparar com o planejado | 🟡 Importante |
| - [ ] | RF-379 | O usuário deve poder lançar um gasto real na moeda local, convertido para reais | 🟡 Importante |
| - [ ] | RF-380 | A conversão deve mostrar o custo com IOF e taxas, com percentuais ajustáveis | 🟡 Importante |
| - [ ] | RF-381 | O usuário deve poder criar uma meta a partir da viagem, acompanhando o valor total | 🟡 Importante |
| - [ ] | RF-382 | O usuário deve poder adicionar o preço da passagem, estimado ou encontrado, ao orçamento da viagem | 🟡 Importante |
| - [ ] | RF-383 | O sistema deve oferecer checklist pronto de documentos, visto, vacina e seguro | 🟢 Desejável |
| - [ ] | RF-384 | O usuário deve poder criar alerta para uma cotação desejada | 🟢 Desejável |
| - [ ] | RF-385 | O usuário deve poder copiar uma viagem | 🟢 Desejável |
| - [ ] | RF-386 | Todo preço de transporte deve indicar se é cotação real ou estimativa, e de quando é | 🟡 Importante |
| - [ ] | RF-387 | O usuário deve poder somar uma reserva para imprevistos ao total, definindo a porcentagem de cada viagem | 🟡 Importante |
| - [ ] | RF-388 | O usuário deve poder marcar itens já pagos e ver quanto falta pagar | 🟡 Importante |
| - [ ] | RF-389 | Durante a viagem, o sistema deve mostrar quanto ainda pode ser gasto por dia | 🟡 Importante |
| - [ ] | RF-390 | O sistema deve lembrar passaporte, visto e check-in | 🟡 Importante |
| - [ ] | RF-391 | O usuário deve poder montar um roteiro dia a dia | 🟢 Desejável |
| - [ ] | RF-392 | O usuário deve poder registrar a moeda já comprada e ver o preço médio | 🟢 Desejável |
| - [ ] | RF-393 | O usuário deve poder comparar destinos lado a lado | 🟢 Desejável |
| - [ ] | RF-394 | O sistema deve mostrar as parcelas da viagem que ainda vencem | 🟢 Desejável |
| - [ ] | RF-849 | A viagem deve ter uma lista da mala, sugerida pelo destino e pelos dias | 🟢 Desejável |
| - [ ] | RF-850 | O sistema deve mostrar para quais destinos o valor guardado já dá | 🟢 Desejável |

> **Nota (jul/2026):** RF-033 usa fonte gratuita (AwesomeAPI/Frankfurter) com **cache de 5 minutos por instância** (memória local). Em serverless o cache efetivo pode ser menor — ver achado T5. Termo "tempo real" foi removido.
> **Nota (dez/2026):** RF-198, RF-199 e RF-200 entram em **fase de estudo técnico** antes de alterar o cálculo atual de estimativa de passagens (`tripFlightPriceService.js`), avaliando fontes gratuitas para aéreo, ônibus/Buser e trem (inclusive agregador próprio com cache).

---

## 🤖 Módulo 06 — Inteligência (Insights e Chatbot)

### Insights

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-044 | O sistema deve gerar um resumo mensal em linguagem natural analisando receitas, despesas e padrões | 🔴 Essencial |
| - [x] | RF-045 | O sistema deve identificar categorias onde o gasto aumentou em relação ao mês anterior | 🔴 Essencial |
| - [x] | RF-046 | O sistema deve gerar sugestões personalizadas de economia com base no perfil e histórico | 🟡 Importante |
| - [x] | RF-047 | O sistema deve gerar alertas preditivos (ex: "No ritmo atual, seu VA acaba dia 22") | 🟡 Importante |
| - [x] | RF-048 | O sistema deve gerar um score de saúde financeira (0-100) com base nos hábitos do usuário | 🟡 Importante |
| - [x] | RF-107 | O sistema deve gerar projeções futuras em 3 cenários (otimista, atual, pessimista) para 3, 6 e 12 meses | 🟡 Importante |
| - [x] | RF-108 | O sistema deve exibir em quanto tempo o usuário ficará negativo caso mantenha o ritmo atual de gastos | 🟡 Importante |
| - [x] | RF-143 | O sistema deve exibir comparações "você vs você mesmo" (mês atual vs média dos meses anteriores, por categoria e no total) | 🟡 Importante |
| - [x] | RF-223 | Cada sugestão do painel deve poder ser aplicada com um clique ("Aplicar sugestão"), criando orçamento, meta ou lembrete **somente após confirmação** do usuário | 🟡 Importante |
| - [x] | RF-224 | O sistema deve prever como o mês corrente vai fechar (despesas e saldo) pelo ritmo de gastos e pelas recorrências pendentes | 🟡 Importante |
| - [x] | RF-225 | O sistema deve apontar anomalias de gasto (categoria acima do padrão, possível duplicidade, gasto atípico) e listar assinaturas/despesas recorrentes com custo mensal e anual | 🟡 Importante |
| - [x] | RF-226 | O sistema deve mostrar o impacto das sugestões de economia no prazo das metas ativas, com o seletor de mês e a evolução do score nos últimos 30 dias | 🟢 Desejável |
| - [ ] | RF-408 | Cada insight deve permitir ver as transações que o geraram | 🟡 Importante |
| - [ ] | RF-409 | O usuário deve poder avaliar e dispensar um insight, que deixa de se repetir | 🟡 Importante |
| - [ ] | RF-410 | O sistema deve avisar na hora sobre gasto fora do padrão ou cobrança repetida | 🟡 Importante |
| - [ ] | RF-411 | O sistema deve gerar uma retrospectiva financeira do ano | 🟢 Desejável |
| - [ ] | RF-841 | Os insights devem mostrar o caminho do dinheiro, da renda até cada categoria | 🟡 Importante |
| - [ ] | RF-842 | Os insights devem mostrar quantos dias de trabalho cada categoria custou | 🟢 Desejável |
| - [ ] | RF-843 | Os insights devem mostrar o gasto por dia da semana e os lugares em que mais se gasta | 🟡 Importante |
| - [ ] | RF-844 | Os insights devem mostrar por quanto tempo o dinheiro dura se a renda parar | 🟡 Importante |
| - [ ] | RF-845 | Os insights devem mostrar se os hábitos do usuário ficaram mais caros | 🟢 Desejável |
| - [ ] | RF-846 | O usuário deve poder simular o futuro com mudanças de renda e gasto | 🟡 Importante |
| - [ ] | RF-847 | O usuário deve poder transformar um insight em desafio | 🟢 Desejável |
| - [ ] | RF-848 | O usuário deve poder perguntar ao assistente a partir de um gráfico | 🟢 Desejável |

### Chatbot

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-049 | O sistema deve disponibilizar um chatbot financeiro acessível via interface de chat | 🔴 Essencial |
| - [x] | RF-050 | O sistema deve permitir perguntas em linguagem natural sobre transações, saldos, metas e categorias | 🔴 Essencial |
| - [x] | RF-051 | O sistema deve contextualizar as respostas do chatbot com os dados reais do usuário | 🔴 Essencial |
| - [x] | RF-052 | O sistema deve limitar o chatbot a responder apenas sobre finanças, recusando perguntas fora do escopo | 🟡 Importante |
| - [x] | RF-053 | O sistema deve guardar as conversas do chatbot por 30 dias desde a última atividade, no estilo ChatGPT (várias conversas com título e lista lateral) | 🟢 Desejável |
| - [x] | RF-215 | O chatbot deve sugerir, **somente quando o usuário pedir**, vídeos do YouTube e materiais de educação financeira escolhidos a partir dos gastos e movimentações dele | 🟡 Importante |
| - [x] | RF-216 | O chatbot deve transformar uma frase livre ("gastei 45 no almoço no VR") em uma prévia de transação e só registrá-la depois que o usuário confirmar | 🟡 Importante |
| - [x] | RF-217 | O usuário deve poder abrir, renomear e **excluir** qualquer conversa do chatbot; a exclusão apaga as mensagens e o logout não apaga as conversas | 🟡 Importante |
| - [x] | RF-218 | O chatbot deve aceitar várias transações numa mesma frase (até 5, cada uma com prévia) e permitir **desfazer o último lote** lançado pelo chat em até 24 h | 🟡 Importante |
| - [x] | RF-219 | O chatbot deve registrar aporte em meta e criar lembrete (ambos com prévia e confirmação) e consultar as dívidas pessoais do próprio usuário | 🟡 Importante |
| - [x] | RF-220 | O chatbot deve simular uma compra (à vista ou parcelada) com parcela, comprometimento da renda e veredito, usando números calculados pelo servidor | 🟢 Desejável |
| - [x] | RF-221 | O chatbot deve exibir atalhos de pergunta que mudam conforme o perfil do usuário (VA/VR, metas, orçamento, dívidas) | 🟢 Desejável |
| - [x] | RF-222 | O chatbot deve transformar a foto de um cupom ou nota em prévia de transação, sem guardar a imagem | 🟢 Desejável |
| - [ ] | RF-395 | O assistente deve responder sobre qualquer período, categoria ou estabelecimento, buscando os dados de cada pergunta | 🔴 Essencial |
| - [ ] | RF-396 | Sem a IA, as respostas por regras devem respeitar o período perguntado | 🟡 Importante |
| - [ ] | RF-397 | O usuário deve poder corrigir e apagar lançamentos pelo chat, com confirmação | 🟡 Importante |
| - [ ] | RF-398 | O assistente deve conhecer cartão, veículos, casa, viagens e contas agendadas | 🟡 Importante |
| - [ ] | RF-399 | As respostas devem poder mostrar gráficos e tabelas | 🟡 Importante |
| - [ ] | RF-400 | O usuário deve poder criar orçamento, meta e recorrência pelo chat, com confirmação | 🟡 Importante |
| - [ ] | RF-401 | O assistente deve simular o efeito de cortes de gasto ao longo dos meses | 🟡 Importante |
| - [ ] | RF-402 | O assistente deve sugerir perguntas seguintes depois de cada resposta | 🟡 Importante |
| - [ ] | RF-403 | O assistente deve poder ser aberto em qualquer tela, sabendo o contexto dela | 🟡 Importante |
| - [ ] | RF-404 | O assistente deve lembrar preferências, que o usuário pode ver e apagar | 🟡 Importante |
| - [ ] | RF-405 | O assistente deve explicar termos financeiros usando os números do usuário | 🟡 Importante |
| - [ ] | RF-406 | O usuário deve poder lançar um gasto por voz | 🟢 Desejável |
| - [ ] | RF-407 | O usuário deve poder escolher o jeito do assistente | 🟢 Desejável |

> **Nota de custo (jul/2026):** IA via **Gemini Flash** (free tier). Resumos mensais são **cacheados** (gerados 1×/mês, não a cada abertura) e o chatbot tem rate limit por usuário. Insights simples continuam **rule-based** (fora do LLM) sempre que possível.

---

## 📅 Módulo 07 — Lembretes e Google Agenda

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-054 | O sistema deve permitir o usuário conectar sua conta Google para integração com o Google Calendar | 🔴 Essencial |
| - [x] | RF-055 | O sistema deve permitir criar lembretes de contas a pagar com data e valor | 🔴 Essencial |
| - [x] | RF-056 | O sistema deve sincronizar lembretes criados como eventos no Google Calendar | 🔴 Essencial |
| - [x] | RF-057 | O sistema deve permitir o usuário ativar/desativar a integração com Google Agenda a qualquer momento | 🔴 Essencial |
| - [x] | RF-058 | O sistema deve permitir configurar antecedência do lembrete (1 dia antes, no dia, etc.) | 🟡 Importante |
| - [x] | RF-058b | O sistema deve importar alterações feitas no Google Calendar de volta para o Pulso (título, data) ao abrir o mês ou após sync manual | 🟡 Importante |
| - [ ] | RF-412 | Uma ocorrência apagada ou movida de um lembrete repetido não deve ser criada de novo | 🔴 Essencial |
| - [ ] | RF-413 | Lembretes repetidos devem aparecer nos meses futuros | 🔴 Essencial |
| - [ ] | RF-414 | Repetições nos dias 29 a 31 devem usar o último dia quando o mês for mais curto | 🟡 Importante |
| - [ ] | RF-415 | O aviso deve ser enviado mesmo que o dia exato da antecedência já tenha passado | 🟡 Importante |
| - [ ] | RF-416 | Lembrete com valor deve ser uma conta agendada: ao marcar como paga, a despesa é lançada | 🔴 Essencial |
| - [ ] | RF-417 | Contas vencidas devem continuar avisando até serem pagas | 🟡 Importante |
| - [ ] | RF-418 | O usuário deve poder pular uma ocorrência ou editar a série a partir dela | 🟡 Importante |
| - [ ] | RF-419 | O sistema deve oferecer repetição semanal, anual e com data de término | 🟡 Importante |
| - [ ] | RF-420 | O usuário deve poder guardar o Pix copia e cola ou o código de barras e copiá-lo | 🟡 Importante |
| - [ ] | RF-421 | O usuário deve poder adiar um aviso | 🟢 Desejável |
| - [ ] | RF-422 | O sistema deve mostrar o total de contas do mês, quanto foi pago e quanto falta | 🟡 Importante |
| - [ ] | RF-423 | O usuário deve poder receber os avisos por email | 🟢 Desejável |
| - [ ] | RF-424 | Faturas, dívidas, veículo e viagem devem criar seus lembretes automaticamente | 🟡 Importante |
| - [ ] | RF-425 | O usuário deve poder escolher vários avisos por lembrete | 🟢 Desejável |
| - [ ] | RF-426 | Os avisos de um mesmo dia devem ser juntados em uma notificação | 🟡 Importante |
| - [ ] | RF-427 | Ao pagar com atraso, o usuário deve poder informar multa e juros e ver o total no ano | 🟢 Desejável |
| - [ ] | RF-428 | O sistema deve avisar quando uma conta vier com valor diferente do anterior | 🟢 Desejável |
| - [ ] | RF-429 | O sistema deve oferecer modelos de contas comuns | 🟢 Desejável |
| - [ ] | RF-430 | O usuário deve poder ver os vencimentos em lista | 🟢 Desejável |
| - [ ] | RF-431 | O usuário deve poder compartilhar um lembrete com a casa | 🟢 Desejável |
| - [ ] | RF-432 | O aviso deve ser opcional em cada lembrete, inclusive a cobrança depois do vencimento | 🟡 Importante |

> **Nota (ago/2026):** RF-058b formaliza a importação Google → Pulso já implementada em `importarAlteracoesDoGoogle`. Correção RF-NOVO-G1: falha de sync na **criação** preserva o lembrete com `sincronizado: false` (RN-097).

## 🚌 Módulo 08 — Gestão de Vale Transporte

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-059 | O sistema deve permitir registrar o valor mensal recebido de VT | 🔴 Essencial |
| - [x] | RF-060 | O sistema deve permitir registrar uso real do VT (passagens utilizadas) | 🔴 Essencial |
| - [x] | RF-061 | O sistema deve permitir registrar venda do VT informando: comprador, data da venda, valor nominal vendido e valor recebido | 🔴 Essencial |
| - [x] | RF-062 | O sistema deve manter um histórico de vendas de VT com todos os detalhes registrados | 🟡 Importante |
| - [x] | RF-063 | O sistema deve calcular a diferença entre valor nominal e valor recebido na venda (perda/ganho) | 🟡 Importante |
| - [x] | RF-066 | O sistema deve exibir saldo atual de VT (recebido – usado – vendido) | 🟡 Importante |
| - [ ] | RF-433 | Usos e vendas com data passada devem ser validados contra o saldo daquele mês | 🔴 Essencial |
| - [ ] | RF-434 | A venda de VT e a receita que ela gera devem ficar ligadas, e apagar uma deve tratar a outra | 🔴 Essencial |
| - [ ] | RF-435 | O usuário deve poder escolher se a sobra de VT acumula para o mês seguinte | 🔴 Essencial |
| - [ ] | RF-436 | O usuário deve poder editar e excluir usos e vendas de VT | 🔴 Essencial |
| - [ ] | RF-437 | O usuário deve poder informar a rotina de dias e passagens, para só confirmar o uso | 🟡 Importante |
| - [ ] | RF-438 | O sistema deve prever se o VT dura até a próxima recarga | 🟡 Importante |
| - [ ] | RF-439 | O sistema deve informar quanto pode ser vendido sem faltar para o uso previsto | 🟡 Importante |
| - [ ] | RF-440 | O usuário deve poder salvar trajetos com valores diferentes, inclusive integração | 🟡 Importante |
| - [ ] | RF-441 | O usuário deve poder marcar folgas, feriados e dias de home office | 🟡 Importante |
| - [ ] | RF-442 | O usuário deve poder ajustar o saldo informando o valor do cartão | 🟡 Importante |
| - [ ] | RF-443 | O usuário deve poder marcar uma venda como fiado e cobrar depois | 🟡 Importante |
| - [ ] | RF-444 | O usuário deve poder salvar compradores e ver o histórico de cada um | 🟢 Desejável |
| - [ ] | RF-445 | O sistema deve comparar quanto o VT cobre e quanto sai do bolso | 🟢 Desejável |
| - [ ] | RF-446 | O usuário deve poder mudar a tarifa a partir de uma data, sem alterar o histórico | 🟡 Importante |
| - [ ] | RF-447 | O usuário deve poder registrar o uso do dia em um toque | 🟡 Importante |
| - [ ] | RF-448 | O usuário deve poder registrar uso de VT pelo chat, com confirmação | 🟡 Importante |
| - [ ] | RF-449 | O sistema deve avisar no dia da recarga e confirmar o valor recebido | 🟡 Importante |
| - [ ] | RF-450 | O sistema deve mostrar o desconto de cada venda e a média do usuário | 🟢 Desejável |
| - [ ] | RF-451 | O usuário deve poder lançar o que pagou do próprio bolso quando o VT acabar | 🟡 Importante |
| - [ ] | RF-452 | O sistema deve gerar um resumo anual de VT recebido, usado, vendido e perdido | 🟢 Desejável |
| - [ ] | RF-839 | O sistema deve comparar o custo do mês de ir de ônibus, de aplicativo ou de carro | 🟢 Desejável |

> **Nota (ago/2026):** CLT pode registrar venda de VT com **aviso** (decisão B — RN-013/040/045). PJ/Pessoa Física continuam bloqueados. Saldo protegido por transação Serializable.

---

## 📈 Módulo 09 — Relatórios e Histórico

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-067 | O sistema deve gerar relatório do período selecionado (mês específico, últimos 3/6/12 meses ou ano) com total de receitas, despesas e saldo, comparado ao período anterior | 🔴 Essencial |
| - [x] | RF-068 | O sistema deve exibir a análise por categoria: o usuário escolhe a categoria e vê a série mensal de gastos em barras *(reescrito — substitui o gráfico de pizza)* | 🔴 Essencial |
| - [x] | RF-069 | O sistema deve exibir gráfico de barras de receitas x despesas por mês, destacando os meses do período selecionado | 🟡 Importante |
| - [x] | RF-070 | O sistema deve exibir gráfico de evolução temporal do saldo, alternando entre saldo do mês e saldo acumulado | 🟡 Importante |
| - [x] | RF-071 | O sistema deve permitir exportar o relatório do período em PDF (resumo, gráficos e tabelas) | 🟡 Importante |
| - [x] | RF-072 | O sistema deve permitir exportar as transações do período em CSV (UTF-8 com BOM, separador `;`) | 🟢 Desejável |
| - [x] | RF-205 | O sistema deve exibir os gastos por recurso (Dinheiro, VA, VR, VT e Poupança) com valor e percentual das despesas | 🟡 Importante |
| - [x] | RF-206 | O sistema deve listar os maiores gastos do período (top 5) com atalho para Transações filtradas | 🟡 Importante |
| - [x] | RF-207 | O sistema deve exibir métricas rápidas: média diária de gastos, dia mais caro e categoria que mais cresceu | 🟢 Desejável |
| - [x] | RF-208 | O sistema deve permitir exportar o relatório em Excel (.xlsx) com aba de resumo (gráficos nativos do Excel) e uma aba por tabela | 🟡 Importante |
| - [ ] | RF-453 | O mês em andamento deve ser comparado com o mesmo número de dias do período anterior | 🔴 Essencial |
| - [ ] | RF-454 | Os relatórios devem ignorar lançamentos pendentes e agendados | 🔴 Essencial |
| - [ ] | RF-455 | O usuário deve poder escolher um período personalizado | 🟡 Importante |
| - [ ] | RF-456 | O usuário deve poder filtrar o relatório por recurso e categoria | 🟡 Importante |
| - [ ] | RF-457 | O usuário deve poder comparar dois períodos à sua escolha | 🟡 Importante |
| - [ ] | RF-458 | O relatório deve mostrar uma tabela de categorias por mês | 🟡 Importante |
| - [ ] | RF-459 | O relatório deve mostrar o ranking de estabelecimentos ou descrições com mais gasto | 🟡 Importante |
| - [ ] | RF-460 | O relatório deve separar gastos fixos de variáveis | 🟡 Importante |
| - [ ] | RF-461 | O relatório deve mostrar a evolução do patrimônio (saldo mais guardado, menos dívidas) | 🟡 Importante |
| - [ ] | RF-462 | O sistema deve ter relatórios de cartão, veículo, viagem e casa | 🟢 Desejável |
| - [ ] | RF-463 | O sistema deve gerar um resumo para o Imposto de Renda com gastos de saúde e educação | 🟢 Desejável |
| - [ ] | RF-464 | O usuário deve poder salvar um conjunto de filtros | 🟢 Desejável |
| - [ ] | RF-465 | O relatório deve começar com uma frase de resumo do que mais mudou | 🟡 Importante |
| - [ ] | RF-466 | O usuário deve poder clicar em um gráfico e ver os lançamentos | 🟡 Importante |
| - [ ] | RF-467 | O relatório deve mostrar a taxa de poupança por mês | 🟡 Importante |
| - [ ] | RF-468 | O relatório deve comparar o orçado com o gasto em cada mês | 🟡 Importante |
| - [ ] | RF-470 | O usuário deve poder escolher as partes incluídas no PDF | 🟢 Desejável |

> **Nota (dez/2026):** entregue no **PULSO-EPIC-018** (FEAT-100 API `GET /api/reports/*`, FEAT-101 tela `/reports`, FEAT-102 exportações). Decisões do PO: **sem pizza** (RF-068 reescrito), Poupança entra nos recursos, transferências não contam como receita/despesa, meses calculados em America/Sao_Paulo. Spec: `Hyperion/.github/plans/specs/PULSO-EPIC-018/`.

---

## 👤 Módulo 10 — Perfil e Configurações

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-073 | O sistema deve permitir o usuário editar nome, email e foto de perfil | 🔴 Essencial |
| - [ ] | RF-074 | O sistema deve permitir alteração de senha para contas com email/senha | 🔴 Essencial |
| - [ ] | RF-075 | O sistema deve permitir configurar receitas fixas mensais (salário, VA, VR, VT) para preenchimento automático | 🔴 Essencial |
| - [x] | RF-076 | O sistema deve permitir alternar entre tema claro e escuro | 🟡 Importante |
| - [ ] | RF-077 | O sistema deve permitir o usuário excluir sua conta e todos os dados associados | 🔴 Essencial |
| - [x] | RF-078 | O sistema deve permitir ativar/desativar o módulo de gamificação (interruptor em `/achievements`, com confirmação ao desligar; o progresso fica guardado e só o streak recomeça ao religar) | 🟡 Importante |
| - [ ] | RF-103 | O sistema deve permitir selecionar o modo de uso: Estagiário, CLT ou Freelancer | 🔴 Essencial |
| - [ ] | RF-104 | O sistema deve adaptar a interface e funcionalidades visíveis conforme o modo selecionado (ex: VT só aparece no modo Estagiário) | 🟡 Importante |
| - [ ] | RF-145 | (Freelancer) O sistema deve permitir configurar reserva automática de um percentual de cada receita para impostos (DAS/INSS), separando esse valor do saldo disponível | 🟡 Importante |
| - [ ] | RF-146 | (Freelancer) O sistema deve tratar renda irregular usando média móvel dos últimos meses em vez de salário fixo nas projeções e sugestões | 🟡 Importante |
| - [ ] | RF-147 | (Freelancer) O sistema deve permitir separar contas/recursos PJ e PF | 🟢 Desejável |
| - [ ] | RF-148 | (CLT) O sistema deve prever 13º salário e férias como receitas futuras no calendário e nas projeções | 🟡 Importante |
| - [ ] | RF-149 | (CLT) O sistema deve permitir registrar o saldo de FGTS de forma informativa (não contabilizado no saldo disponível) | 🟢 Desejável |

---

## 🎮 Módulo 11 — Gamificação

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-079 | O sistema deve rastrear o streak de dias consecutivos (fuso de São Paulo); o dia conta como ativo com **pelo menos uma transação ou o quiz diário concluído** | 🟡 Importante |
| - [x] | RF-080 | O sistema deve conceder conquistas ao atingir marcos, a partir de um catálogo de 76 conquistas em 11 categorias, com avaliação automática, sincronização retroativa do histórico e XP por conquista | 🟡 Importante |
| - [x] | RF-081 | O sistema deve atribuir um **elo financeiro** pelo XP acumulado: Bronze, Prata, Ouro, Platina, Diamante e Lendário, cada um com as divisões III, II e I (18 degraus, de 0 a 23.500 XP) | 🟢 Desejável |
| - [x] | RF-082 | O sistema deve gerar um desafio mensal personalizado por **regras sobre o histórico do usuário** (8 modelos, dificuldade pelo elo), com progresso e recompensa em XP; a IA fica como evolução opcional | 🟢 Desejável |
| - [x] | RF-083 | O sistema deve exibir a tela de gamificação (`/achievements`) com sequência, nível, conquistas desbloqueadas e pendentes, desafio do mês, dica, quiz e histórico de XP | 🟡 Importante |
| - [x] | RF-105 | O sistema deve oferecer uma dica educativa por dia, escolhida pelo perfil do usuário e sem repetir em 30 dias (módulo ativável/desativável) | 🟡 Importante |
| - [x] | RF-106 | O sistema deve oferecer um **quiz financeiro diário de 7 perguntas** personalizadas pelo perfil, com XP por acerto, por conclusão e por gabarito completo | 🟢 Desejável |
| - [x] | RF-209 | O sistema deve exibir o histórico de XP da semana (origem, descrição, data/hora e valor) com o total do período | 🟢 Desejável |
| - [x] | RF-210 | A vitrine de conquistas deve rodar em duas faixas em loop, rolável à mão (rolar para o loop), com pausa no hover e no foco e respeito a `prefers-reduced-motion` | 🟢 Desejável |
| - [x] | RF-211 | O sistema deve manter o catálogo de 76 conquistas com raridade (Comum, Rara, Épica, Lendária), categoria, critério e progresso, com painel "Ver todas" filtrável | 🟡 Importante |
| - [x] | RF-212 | O sistema deve exibir o **ranking Brasil** dos usuários do Pulso por XP da semana ou total (top 10 e a posição do usuário), só com quem usa a gamificação e mostrando apenas nome e inicial do sobrenome | 🟢 Desejável |
| - [x] | RF-213 | A tela de gamificação deve mostrar o calendário de atividade dos últimos 35 dias, as conquistas mais perto de desbloquear ("Quase lá") e estatísticas do nível (XP da semana, % de conquistas, recorde e desafio) | 🟢 Desejável |
| - [x] | RF-214 | Ao subir de elo, a tela de gamificação deve exibir uma animação de promoção em tela cheia (revisível ao clicar no brasão), respeitando `prefers-reduced-motion` | 🟢 Desejável |
| - [ ] | RF-471 | Desafios de limite e de dias sem gasto só devem valer com um mínimo de dias ativos; um dia sem gasto precisa ser confirmado por lançamento ou pelo usuário | 🔴 Essencial |
| - [ ] | RF-472 | O quiz só deve ser concluído, render XP e contar para o streak quando houver um mínimo de perguntas respondidas | 🔴 Essencial |
| - [ ] | RF-473 | O XP de hábitos financeiros deve pesar mais que o XP do quiz | 🟡 Importante |
| - [ ] | RF-474 | Conquistas por quantidade devem contar apenas lançamentos com mais de 24 horas | 🟡 Importante |
| - [ ] | RF-475 | XP de conquistas sincronizadas retroativamente não deve contar no ranking semanal | 🟡 Importante |
| - [ ] | RF-476 | O usuário deve poder receber um aviso opcional de streak em risco, no horário que escolher | 🟡 Importante |
| - [ ] | RF-477 | O usuário deve poder confirmar "hoje não gastei nada" para manter o streak | 🟡 Importante |
| - [ ] | RF-478 | O usuário deve ganhar protetores de streak, usados automaticamente em um dia esquecido | 🟡 Importante |
| - [ ] | RF-479 | O sistema deve propor missões semanais curtas ligadas à organização financeira | 🟡 Importante |
| - [ ] | RF-480 | Pagar conta em dia, fechar o mês no azul e respeitar o orçamento devem render XP | 🟡 Importante |
| - [ ] | RF-481 | O usuário deve poder consultar o extrato de XP, com a origem de cada ganho | 🟡 Importante |
| - [ ] | RF-482 | O usuário deve poder escolher o desafio do mês entre opções e trocá-lo uma vez | 🟡 Importante |
| - [ ] | RF-483 | O usuário deve poder ligar e desligar separadamente quiz, streak, ranking, desafios e dica | 🟡 Importante |
| - [ ] | RF-484 | O sistema deve mostrar quanto os desafios concluídos economizaram em relação à média | 🟡 Importante |
| - [ ] | RF-485 | O usuário deve poder pausar o streak em férias ou imprevistos, com limite de dias por ano | 🟡 Importante |
| - [ ] | RF-486 | O sistema deve liberar recompensas visuais por elo (molduras, títulos e temas) | 🟢 Desejável |
| - [ ] | RF-487 | O usuário deve poder participar de um ranking entre amigos ou grupo | 🟢 Desejável |
| - [ ] | RF-488 | O sistema deve gerar uma retrospectiva do ano compartilhável, sem expor valores | 🟢 Desejável |
| - [ ] | RF-489 | Perguntas erradas do quiz devem voltar dias depois, com a explicação | 🟢 Desejável |
| - [ ] | RF-490 | O sistema deve oferecer trilhas de aprendizado por tema | 🟢 Desejável |
| - [ ] | RF-491 | O sistema deve propor desafios sazonais (IPVA/IPTU, Black Friday, 13º) | 🟢 Desejável |
| - [ ] | RF-492 | O usuário deve poder participar de desafios em casal ou grupo, sem expor valores | 🟢 Desejável |

---|---|---|---|
| - [ ] | RF-079 | O sistema deve rastrear streak de dias consecutivos com registro de transação | 🟡 Importante |
| - [ ] | RF-080 | O sistema deve conceder conquistas ao atingir marcos (ex: "Primeiro mês no positivo", "30 dias de streak") | 🟡 Importante |
| - [ ] | RF-081 | O sistema deve atribuir um nível financeiro ao usuário (Iniciante → Consciente → Estrategista → Investidor) | 🟢 Desejável |
| - [ ] | RF-082 | O sistema deve gerar desafios mensais personalizados (ex: "Gaste 10% menos em delivery") | 🟢 Desejável |
| - [ ] | RF-083 | O sistema deve exibir um painel de conquistas desbloqueadas e pendentes | 🟡 Importante |
| - [ ] | RF-105 | O sistema deve oferecer dicas educativas contextualizadas baseadas nos hábitos do usuário (módulo ativável/desativável) | 🟡 Importante |
| - [ ] | RF-106 | O sistema deve oferecer quizzes financeiros semanais com XP como recompensa | 🟢 Desejável |

---

## 🏠 Módulo 12 — Homepage (Landing Page)

> **Status:** landing pública implementada em `LandingPage.jsx` com hero, features, público-alvo, benefícios, seção do app e CTAs (depoimentos retirados).

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-084 | O sistema deve exibir uma homepage pública apresentando o Pulso, suas funcionalidades e benefícios | 🔴 Essencial |
| - [x] | RF-085 | A homepage deve conter botões de chamada para ação (Cadastrar e Entrar) | 🔴 Essencial |
| - [x] | RF-086 | A homepage deve exibir seções com os principais módulos do sistema (dashboard, metas, viagens, insights, chatbot, gamificação) | 🟡 Importante |
| - [x] | RF-087 | A homepage deve ser responsiva e atraente visualmente com a paleta Vital Purple | 🔴 Essencial |
| - [ ] | RF-493 | A homepage deve apresentar todos os módulos disponíveis, agrupados por uso | 🟡 Importante |
| - [ ] | RF-494 | A homepage não deve ter link para telas internas de desenvolvimento | 🟡 Importante |
| - [ ] | RF-495 | Os textos da homepage devem prometer apenas o que o produto entrega | 🟡 Importante |
| - [ ] | RF-496 | A seção do app deve indicar "Em breve" enquanto não houver app publicado | 🟡 Importante |
| - [ ] | RF-497 | A página deve se declarar em português e ter descrição e imagem de compartilhamento | 🟡 Importante |
| - [ ] | RF-498 | A Política de Privacidade deve listar todos os parceiros usados | 🔴 Essencial |
| - [ ] | RF-499 | O usuário e o visitante devem poder enviar mensagem por um formulário de contato, sem expor o email de destino | 🔴 Essencial |
| - [ ] | RF-500 | A homepage deve mostrar telas reais do produto, com dados de exemplo | 🟡 Importante |
| - [ ] | RF-501 | A homepage deve ter uma seção de perguntas frequentes | 🟡 Importante |
| - [ ] | RF-502 | A homepage deve explicar como funciona em três passos | 🟡 Importante |
| - [ ] | RF-503 | A homepage deve ter uma seção sobre segurança e uso dos dados | 🟡 Importante |
| - [ ] | RF-504 | O visitante deve poder ver exemplos conforme o seu perfil, que já preenche o onboarding | 🟡 Importante |
| - [ ] | RF-505 | No celular, o botão de cadastro deve permanecer visível durante a rolagem | 🟢 Desejável |
| - [ ] | RF-506 | A homepage deve ter contraste adequado, navegação por teclado e respeitar a redução de animações | 🟡 Importante |
| - [ ] | RF-507 | A homepage deve carregar sem o restante da aplicação | 🟡 Importante |
| - [ ] | RF-508 | O visitante deve poder entrar com o Google direto da homepage | 🟢 Desejável |
| - [ ] | RF-509 | A homepage deve comparar o Pulso com planilhas e outros apps | 🟢 Desejável |
| - [ ] | RF-510 | O visitante deve poder explorar uma conta de demonstração sem cadastro | 🟢 Desejável |
| - [ ] | RF-511 | O visitante deve poder simular quanto pode gastar por dia | 🟢 Desejável |
| - [ ] | RF-512 | O visitante deve poder instalar o Pulso pelo navegador | 🟢 Desejável |
| - [ ] | RF-513 | O sistema deve ter uma página de novidades | 🟢 Desejável |
| - [ ] | RF-514 | A homepage deve exibir depoimentos reais autorizados | 🟢 Desejável |
| - [ ] | RF-515 | O sistema deve medir visitas e cadastros de forma anônima, sem cookies de rastreio | 🟢 Desejável |
| - [ ] | RF-516 | Links de convite devem abrir uma página explicando o convite | 🟢 Desejável |
| - [ ] | RF-517 | O sistema deve publicar artigos educativos | 🟢 Desejável |
| - [ ] | RF-518 | O sistema deve oferecer calculadoras abertas (13º, férias, salário líquido e reserva) | 🟢 Desejável |
| - [ ] | RF-519 | O sistema deve informar quando estiver iniciando ou fora do ar | 🟢 Desejável |

---

## 👥 Módulo 13 — Grupos

> Detalhamento técnico e gaps: [Modulos/Grupos.md](../../02-Engenharia/Modulos/Grupos.md)

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-088 | O sistema deve permitir criar um grupo com nome e descrição | 🔴 Essencial |
| - [x] | RF-089 | O sistema deve gerar um link/código de convite para o grupo | 🔴 Essencial |
| - [x] | RF-090 | O sistema deve permitir entrar em um grupo via link/código de convite | 🔴 Essencial |
| - [x] | RF-091 | O sistema deve permitir que o criador do grupo defina um papel para cada membro (admin ou membro) | 🟡 Importante |
| - [x] | RF-092 | O sistema deve permitir vincular uma viagem ao grupo para planejamento compartilhado | 🔴 Essencial |
| - [x] | RF-093 | O sistema deve permitir que membros do grupo adicionem pretensões de gastos na viagem compartilhada | 🔴 Essencial |
| - [x] | RF-094 | O sistema deve calcular o custo total da viagem do grupo somando pretensões de todos os membros | 🔴 Essencial |
| - [x] | RF-095 | O sistema deve exibir quanto cada membro deve contribuir para a viagem | 🟡 Importante |
| - [x] | RF-096 | O sistema deve permitir criar metas financeiras compartilhadas no grupo | 🟡 Importante |
| - [x] | RF-097 | O sistema deve permitir que cada membro faça aportes individuais na meta do grupo | 🟡 Importante |
| - [x] | RF-098 | O sistema deve manter os perfis e finanças pessoais completamente separados dos dados do grupo | 🔴 Essencial |
| - [x] | RF-099 | O sistema deve permitir o membro sair do grupo a qualquer momento | 🔴 Essencial |
| - [x] | RF-100 | O sistema deve permitir o admin remover membros do grupo | 🟡 Importante |
| - [x] | RF-101 | O sistema deve exibir um painel do grupo com resumo das viagens e metas compartilhadas | 🟡 Importante |
| - [x] | RF-102 | O sistema deve permitir chat/mensagens dentro do grupo | 🟢 Desejável |
| - [ ] | RF-520 | O admin deve poder editar e excluir metas do grupo | 🔴 Essencial |
| - [ ] | RF-521 | O membro deve poder editar e excluir os próprios aportes, e o admin, qualquer aporte | 🔴 Essencial |
| - [ ] | RF-522 | Ao sair um membro, o sistema deve perguntar se as pretensões ficam, e o admin deve poder removê-las depois | 🔴 Essencial |
| - [x] | RF-523 | O código de convite deve mudar quando alguém é removido do grupo | 🔴 Essencial |
| - [ ] | RF-524 | O admin deve aprovar quem pede para entrar no grupo | 🟡 Importante |
| - [ ] | RF-525 | O grupo deve permitir várias viagens, guardando o histórico sem apagar pretensões | 🟡 Importante |
| - [ ] | RF-526 | Ao vincular uma viagem pessoal, o usuário deve poder copiar também o orçamento | 🟡 Importante |
| - [ ] | RF-527 | O prazo de meta e a data da viagem não devem ser aceitos no passado | 🟡 Importante |
| - [ ] | RF-528 | O usuário deve poder apagar a própria mensagem do chat | 🟡 Importante |
| - [ ] | RF-529 | O aporte no grupo deve sair do saldo disponível, com a opção de apenas registrar | 🟡 Importante |
| - [ ] | RF-530 | O grupo deve ter um tipo (viagem, evento, vaquinha ou presente), mostrando só o que o tipo usa | 🟡 Importante |
| - [ ] | RF-531 | O grupo deve mostrar quanto cada um precisa guardar por mês e quem está atrasado | 🟡 Importante |
| - [ ] | RF-532 | O grupo deve calcular o acerto de contas (quem paga quem) | 🟡 Importante |
| - [ ] | RF-533 | O grupo deve ter um histórico de atividades | 🟡 Importante |
| - [ ] | RF-534 | O admin deve poder arquivar o grupo sem apagar os dados | 🟡 Importante |
| - [ ] | RF-535 | Os membros devem poder lançar os gastos reais da viagem e compará-los com as pretensões | 🟡 Importante |
| - [ ] | RF-536 | O grupo deve ter um fechamento com planejado, gasto e saldo de cada membro | 🟡 Importante |
| - [ ] | RF-537 | Cada membro deve poder escolher quais avisos do grupo receber | 🟡 Importante |
| - [ ] | RF-538 | O membro deve poder receber um lembrete privado de aporte | 🟡 Importante |
| - [ ] | RF-539 | A divisão deve permitir pesos diferentes por membro | 🟡 Importante |
| - [ ] | RF-540 | O membro deve poder participar apenas de parte dos itens ou dos dias | 🟡 Importante |
| - [ ] | RF-541 | O grupo deve poder indicar um tesoureiro e quanto deve estar com essa pessoa | 🟡 Importante |
| - [ ] | RF-542 | O aporte deve poder ficar pendente até o tesoureiro confirmar | 🟡 Importante |
| - [ ] | RF-543 | O grupo deve simular o efeito da desistência de um membro | 🟡 Importante |
| - [ ] | RF-544 | O grupo deve permitir enquetes | 🟢 Desejável |
| - [ ] | RF-545 | O grupo deve ter uma lista de tarefas com responsáveis | 🟢 Desejável |
| - [ ] | RF-546 | O grupo deve exibir a chave Pix de quem recebe, apenas para cópia | 🟢 Desejável |
| - [ ] | RF-547 | A viagem do grupo deve ter um roteiro por dia | 🟢 Desejável |
| - [ ] | RF-548 | A sobra de uma meta deve poder ser devolvida proporcionalmente ou passada para a próxima | 🟢 Desejável |
| - [ ] | RF-549 | O grupo deve permitir incluir na divisão pessoas sem conta no Pulso | 🟢 Desejável |
| - [ ] | RF-550 | O grupo deve gerar um resumo em imagem ou PDF para compartilhar | 🟢 Desejável |
| - [ ] | RF-551 | O sistema deve oferecer modelos de grupo com itens comuns | 🟢 Desejável |
| - [ ] | RF-552 | Metas do grupo devem poder ser em moeda estrangeira | 🟢 Desejável |
| - [ ] | RF-553 | O grupo deve ter um álbum da viagem | 🟢 Desejável |
| - [ ] | RF-833 | O grupo deve ter uma lista de quem leva o quê | 🟢 Desejável |
| - [ ] | RF-834 | O grupo deve mostrar quem ainda falta pagar, com lembrete privado | 🟡 Importante |

**RF-095:** toggle *Por pretensão* / *Divisão igual* no card viagem, persistido no servidor (`grupos.modo_divisao`). "Quem paga quem" (acerto de contas) e split custom por % → módulo **Divisão de Despesas** (`/expense-split`, RF-115–120), a vincular depois.

**RF-102:** chat com polling rápido (~3s, pausado quando a aba não está visível). WebSocket tradicional não é viável enquanto a API rodar como funções serverless na Vercel — ver detalhe em Modulos/Grupos.md.

> **Nota (jul/2026):** a infraestrutura de Grupos (membros, convites, papéis, notificações, chat) será **reaproveitada** pelo Modo Casal/Família (Módulo 23) via um "tipo" de espaço (`VIAGEM` vs `FAMILIA`).

---
## 📊 Módulo 14 — Orçamento Mensal

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-109 | O sistema deve permitir definir um limite mensal de gasto por categoria | 🔴 Essencial |
| - [x] | RF-110 | O sistema deve exibir barra de progresso do gasto atual vs limite definido por categoria | 🔴 Essencial |
| - [x] | RF-111 | O sistema deve alertar quando o gasto atingir 80% do limite de uma categoria | 🟡 Importante |
| - [x] | RF-112 | O sistema deve alertar quando o gasto estourar o limite de uma categoria | 🔴 Essencial |
| - [x] | RF-113 | O sistema deve permitir editar os limites de orçamento a qualquer momento | 🟡 Importante |
| - [x] | RF-114 | O sistema deve exibir um resumo visual de quanto ainda pode gastar por categoria no mês | 🔴 Essencial |
| - [x] | RF-150 | O sistema deve permitir "rollover" de orçamento: o valor não gasto de uma categoria acumula no limite do mês seguinte (ativável por categoria) | 🟡 Importante |
| - [ ] | RF-554 | O usuário deve poder configurar a repetição do orçamento a cada mês (desligada por padrão) | 🟡 Importante |
| - [ ] | RF-555 | A sobra acumulada deve ser recalculada quando o mês anterior mudar | 🟡 Importante |
| - [ ] | RF-556 | O usuário deve poder copiar o orçamento de qualquer mês | 🟡 Importante |
| - [ ] | RF-557 | O total gasto deve incluir as categorias sem limite, identificadas à parte | 🔴 Essencial |
| - [ ] | RF-558 | A comparação com a renda deve somar os benefícios (VA e VR) | 🟡 Importante |
| - [ ] | RF-559 | Após o aumento de um limite, o sistema deve poder alertar novamente | 🟡 Importante |
| - [ ] | RF-560 | O sistema deve sugerir limites com base no histórico | 🟡 Importante |
| - [ ] | RF-561 | O orçamento deve mostrar quanto se pode gastar por dia em cada categoria | 🟡 Importante |
| - [ ] | RF-562 | O usuário deve poder definir um teto geral do mês | 🟡 Importante |
| - [ ] | RF-563 | O usuário deve poder mover saldo entre categorias | 🟡 Importante |
| - [ ] | RF-564 | O sistema deve avisar quando o ritmo de gasto indicar estouro | 🟡 Importante |
| - [ ] | RF-565 | O usuário deve poder escolher o percentual dos alertas ou desligá-los | 🟡 Importante |
| - [ ] | RF-566 | Ao ligar a repetição, o usuário deve poder escolher quais categorias repetem | 🟡 Importante |
| - [ ] | RF-567 | O usuário deve poder simular o efeito de uma compra no orçamento | 🟡 Importante |
| - [ ] | RF-568 | Contas fixas do mês devem aparecer como valor comprometido antes do pagamento | 🔴 Essencial |
| - [ ] | RF-569 | O orçamento deve ter um fechamento do mês com sugestões para o próximo | 🟡 Importante |
| - [ ] | RF-570 | O usuário deve escolher o destino da sobra: acumular, enviar a uma meta ou deixar livre | 🟡 Importante |
| - [ ] | RF-571 | Ao registrar uma despesa, o sistema deve mostrar quanto resta na categoria antes de salvar | 🟡 Importante |
| - [ ] | RF-572 | O orçamento deve mostrar o histórico de orçado e gasto por categoria | 🟡 Importante |
| - [ ] | RF-573 | O usuário deve poder excluir um gasto pontual do cálculo do orçamento | 🟡 Importante |
| - [ ] | RF-574 | O sistema deve montar um orçamento inicial pelo modelo 50/30/20 | 🟢 Desejável |
| - [ ] | RF-575 | O usuário deve poder definir limites por recurso (dinheiro, VA, VR) | 🟢 Desejável |
| - [ ] | RF-576 | O usuário deve poder contar o orçamento de um pagamento ao outro | 🟢 Desejável |
| - [ ] | RF-577 | Casal ou casa devem poder ter orçamento compartilhado | 🟢 Desejável |
| - [ ] | RF-578 | O usuário deve poder definir um limite para um grupo de categorias | 🟢 Desejável |
| - [ ] | RF-579 | O usuário deve poder criar orçamentos de ocasião sem alterar o padrão | 🟢 Desejável |
| - [ ] | RF-580 | O usuário deve poder marcar categorias essenciais, que nunca recebem sugestão de corte | 🟢 Desejável |
| - [ ] | RF-581 | Reembolsos devem abater o gasto da categoria | 🟢 Desejável |
| - [ ] | RF-826 | O orçamento deve mostrar quanto foi gasto em cada semana do mês | 🟡 Importante |
| - [ ] | RF-827 | O usuário deve poder ligar um modo de mês apertado, que reduz os limites em um percentual e pode ser desfeito | 🟡 Importante |
| - [ ] | RF-828 | O modo apertado não deve mexer nas categorias marcadas como essenciais | 🟡 Importante |
---
## 💸 Módulo 15 — Divisão de Despesas

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-115 | O sistema deve permitir registrar uma despesa compartilhada informando valor total e participantes | 🔴 Essencial |
| - [x] | RF-116 | O sistema deve calcular automaticamente quanto cada participante deve | 🔴 Essencial |
| - [x] | RF-117 | O sistema deve permitir divisão igualitária ou por valores personalizados | 🟡 Importante |
| - [x] | RF-118 | O sistema deve permitir marcar quem já pagou sua parte | 🔴 Essencial |
| - [x] | RF-119 | O sistema deve exibir saldo consolidado (quanto me devem vs quanto eu devo) | 🟡 Importante |
| - [x] | RF-120 | O sistema deve permitir enviar lembrete de cobrança para participantes do grupo | 🟢 Desejável |
| - [ ] | RF-582 | Quando o usuário paga a conta, o total deve sair do saldo, apenas a parte dele contar como gasto e no orçamento, e as devoluções voltarem ao saldo sem contar como renda | 🔴 Essencial |
| - [ ] | RF-583 | O usuário não deve aparecer como pessoa a ser cobrada nas próprias divisões | 🔴 Essencial |
| - [ ] | RF-584 | Quem pagou a conta deve entrar automaticamente como participante | 🟡 Importante |
| - [ ] | RF-585 | A parte do próprio usuário deve poder ser zero | 🟡 Importante |
| - [ ] | RF-586 | A divisão personalizada deve mostrar quanto falta para fechar o total | 🟡 Importante |
| - [ ] | RF-587 | A divisão deve guardar a categoria escolhida | 🟡 Importante |
| - [ ] | RF-588 | Divisões quitadas devem ficar no histórico até o usuário apagá-las | 🟡 Importante |
| - [ ] | RF-589 | O usuário deve poder registrar uma observação na divisão | 🟢 Desejável |
| - [ ] | RF-590 | O usuário deve poder salvar pessoas sem conta e reutilizá-las nas divisões, grupos e casal | 🟡 Importante |
| - [ ] | RF-591 | O sistema deve mostrar o saldo consolidado por pessoa | 🟡 Importante |
| - [ ] | RF-592 | O usuário deve poder acertar de uma vez tudo o que há com uma pessoa | 🟡 Importante |
| - [ ] | RF-593 | O sistema deve aceitar pagamento parcial de uma parte | 🟡 Importante |
| - [ ] | RF-594 | O sistema deve gerar uma mensagem de cobrança para copiar ou abrir no WhatsApp | 🟡 Importante |
| - [ ] | RF-595 | A cobrança deve poder incluir o Pix copia e cola com o valor preenchido | 🟡 Importante |
| - [ ] | RF-596 | O usuário deve poder dividir um lançamento já existente | 🟡 Importante |
| - [ ] | RF-597 | O sistema deve compensar valores que duas pessoas devem uma à outra | 🟡 Importante |
| - [ ] | RF-598 | Uma divisão deve aceitar mais de um pagador | 🟡 Importante |
| - [ ] | RF-599 | O usuário deve poder redistribuir a parte de quem não vai pagar | 🟡 Importante |
| - [ ] | RF-600 | O usuário deve poder salvar turmas de participantes | 🟡 Importante |
| - [ ] | RF-601 | O usuário deve poder perdoar um valor, que passa a contar como gasto dele | 🟡 Importante |
| - [ ] | RF-602 | O sistema deve reunir em uma visão o que cada pessoa deve em divisões e dívidas pessoais | 🟡 Importante |
| - [ ] | RF-603 | A divisão deve aceitar vencimento combinado e mostrar o atraso | 🟡 Importante |
| - [ ] | RF-604 | O usuário deve poder juntar várias contas do mesmo evento em um acerto único | 🟡 Importante |
| - [ ] | RF-605 | O valor pago a mais deve ficar como crédito para as próximas divisões | 🟡 Importante |
| - [ ] | RF-606 | Ao excluir uma divisão com lançamentos, o sistema deve perguntar o que fazer com eles | 🔴 Essencial |
| - [ ] | RF-607 | Uma divisão igualitária deve ser criada apenas com valor e pessoas, com as demais opções recolhidas | 🟡 Importante |
| - [ ] | RF-608 | O usuário deve poder dividir por itens consumidos | 🟢 Desejável |
| - [ ] | RF-609 | O usuário deve poder ratear gorjeta ou taxa de serviço | 🟢 Desejável |
| - [ ] | RF-610 | O usuário deve poder repetir uma divisão periodicamente | 🟢 Desejável |
| - [ ] | RF-611 | Um participante sem conta deve poder ver a própria parte por um link | 🟢 Desejável |
| - [ ] | RF-612 | O usuário deve poder anexar a foto do comprovante | 🟢 Desejável |
| - [ ] | RF-613 | A divisão deve aceitar moeda estrangeira com a cotação do dia | 🟢 Desejável |
| - [ ] | RF-614 | Participantes com conta no Pulso devem receber a cobrança e confirmar o pagamento | 🟢 Desejável |
| - [ ] | RF-615 | O usuário deve poder arredondar a parte de cada participante | 🟢 Desejável |
| - [ ] | RF-835 | O usuário deve poder começar uma divisão por um modelo pronto (mercado, pizza, combustível) | 🟢 Desejável |
| - [ ] | RF-836 | A divisão deve mostrar quem mais pagou pela turma nos últimos meses | 🟢 Desejável |

**Notas:** módulo standalone (`/expense-split`), participantes por nome livre (mesmo padrão de Dívidas Pessoais — sem exigir conta Pulso); rateio igual usa aritmética de centavos determinística (RNF-016); "lembrete de cobrança" (RN-086) cria um `Lembrete` de calendário real pro organizador (autolembrete), vinculado a 1+ participantes via relação N:N (`Lembrete.divisaoParticipantes`, tabela `_DivisaoParticipanteToLembrete`) — um único lembrete pode cobrir vários participantes pendentes de uma mesma divisão. O lembrete é cancelado automaticamente quando todos os participantes que ele cobre quitam suas partes, e é excluído junto se a divisão for excluída antes de ser quitada. Integração com o toggle de RF-095 (Grupos) fica para depois, como já documentado em [Modulos/Grupos.md](../../02-Engenharia/Modulos/Grupos.md).
---
## 📅 Módulo 16 — Calendário Financeiro

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-121 | O sistema deve exibir um calendário mensal visual com marcadores de transações por dia | 🔴 Essencial |
| - [x] | RF-122 | O sistema deve diferenciar visualmente dias com receitas (verde), despesas (vermelho) e ambos (roxo) | 🔴 Essencial |
| - [x] | RF-123 | O sistema deve exibir os dias de recebimento fixo (salário, VA, VR, VT) destacados no calendário | 🟡 Importante |
| - [x] | RF-124 | O sistema deve exibir vencimentos de contas/lembretes no calendário | 🟡 Importante |
| - [x] | RF-125 | O sistema deve permitir clicar em um dia para ver o detalhe das transações daquele dia | 🔴 Essencial |
| - [ ] | RF-616 | Contas vencidas e não pagas devem aparecer sempre no calendário, destacadas | 🔴 Essencial |
| - [ ] | RF-617 | Os ajustes de saldo da importação não devem aparecer como gasto ou receita nos dias | 🟡 Importante |
| - [ ] | RF-618 | Transferências devem aparecer identificadas, sem contar como gasto | 🟡 Importante |
| - [ ] | RF-619 | Os recebimentos devem aceitar dia útil, além de dia fixo | 🔴 Essencial |
| - [ ] | RF-620 | O usuário deve poder confirmar no dia se o valor previsto foi recebido, separando previsto de recebido | 🟡 Importante |
| - [ ] | RF-621 | O resumo do mês atual deve comparar com o mesmo período do mês anterior | 🟡 Importante |
| - [ ] | RF-622 | O usuário deve poder registrar um lançamento a partir do dia | 🟡 Importante |
| - [ ] | RF-623 | O calendário deve mostrar o saldo previsto por dia com o que está agendado, com estimativa opcional dos gastos do dia a dia | 🔴 Essencial |
| - [ ] | RF-624 | O sistema deve mostrar quanto sobra até o próximo recebimento | 🟡 Importante |
| - [ ] | RF-625 | Os dias do calendário devem mostrar os valores | 🟡 Importante |
| - [ ] | RF-626 | O calendário deve reunir fatura, dívidas, divisões, metas, viagens e veículo | 🟡 Importante |
| - [ ] | RF-627 | O calendário deve considerar dias úteis e feriados nacionais | 🟡 Importante |
| - [ ] | RF-628 | O usuário deve poder filtrar o que aparece no calendário | 🟡 Importante |
| - [ ] | RF-629 | O calendário deve resumir o que vence na semana | 🟡 Importante |
| - [ ] | RF-630 | O sistema deve sugerir o melhor dia para pagar contas que vencem antes do recebimento | 🟡 Importante |
| - [ ] | RF-631 | O usuário deve poder ligar um alerta antes de o saldo previsto ficar negativo | 🟡 Importante |
| - [ ] | RF-632 | O calendário deve mostrar o fechamento da fatura e o melhor dia de compra | 🟡 Importante |
| - [ ] | RF-633 | O calendário deve ter uma visão do ano com os meses de maior gasto previsto | 🟡 Importante |
| - [ ] | RF-634 | O sistema deve perguntar sobre contas habituais que não apareceram no mês | 🟡 Importante |
| - [ ] | RF-635 | A opção de ocultar valores deve valer no calendário | 🟡 Importante |
| - [ ] | RF-636 | O calendário deve ter visão de semana | 🟢 Desejável |
| - [ ] | RF-637 | O calendário deve ter um mapa de calor dos gastos | 🟢 Desejável |
| - [ ] | RF-638 | O usuário deve poder simular o pagamento em outro dia | 🟢 Desejável |
| - [ ] | RF-639 | O usuário deve poder assinar o calendário no Apple Calendar ou Outlook | 🟢 Desejável |
| - [ ] | RF-640 | O usuário deve poder arrastar uma conta para remarcá-la | 🟢 Desejável |
| - [ ] | RF-641 | O usuário deve poder cadastrar datas importantes com o valor que pretende gastar | 🟢 Desejável |
| - [ ] | RF-642 | O usuário deve poder imprimir ou exportar o mês em PDF | 🟢 Desejável |
| - [ ] | RF-643 | O calendário deve marcar a sequência de dias sem gastar | 🟢 Desejável |
---
## 🤝 Módulo 17 — Dívidas Pessoais

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-126 | O sistema deve permitir registrar um empréstimo feito a alguém (quem me deve) com valor, pessoa e data | 🔴 Essencial |
| - [x] | RF-127 | O sistema deve permitir registrar um empréstimo recebido de alguém (quem eu devo) com valor, pessoa e data | 🔴 Essencial |
| - [x] | RF-128 | O sistema deve permitir definir prazo de devolução para cada dívida | 🟡 Importante |
| - [x] | RF-129 | O sistema deve permitir marcar uma dívida como paga/devolvida | 🔴 Essencial |
| - [x] | RF-130 | O sistema deve exibir saldo consolidado: total que me devem vs total que eu devo | 🔴 Essencial |
| - [x] | RF-131 | O sistema deve exibir histórico completo de empréstimos (ativos e quitados) | 🟡 Importante |
| - [x] | RF-132 | O sistema deve alertar quando uma dívida estiver próxima do vencimento | 🟢 Desejável |
| - [ ] | RF-644 | O prazo de devolução deve aceitar a própria data do empréstimo e não gerar erro quando pré-preenchido | 🟡 Importante |
| - [ ] | RF-645 | Empréstimos e pagamentos devem mexer no saldo sem contar como gasto ou renda, com a opção de apenas registrar | 🔴 Essencial |
| - [ ] | RF-646 | O sistema deve continuar avisando depois do vencimento, com aviso opcional | 🟡 Importante |
| - [ ] | RF-647 | O aviso de vencimento deve dizer quem deve a quem | 🟡 Importante |
| - [ ] | RF-648 | Dívidas quitadas devem ficar no histórico até o usuário apagá-las | 🟡 Importante |
| - [ ] | RF-649 | O pagamento não pode ter data anterior à do empréstimo | 🟡 Importante |
| - [ ] | RF-650 | O usuário deve poder parcelar o acordo de uma dívida | 🟡 Importante |
| - [ ] | RF-651 | Dívidas a receber devem ter mensagem de cobrança pronta e Pix copia e cola | 🟡 Importante |
| - [ ] | RF-652 | O usuário deve poder remarcar o prazo, mantendo o histórico | 🟡 Importante |
| - [ ] | RF-653 | O usuário deve poder perdoar uma dívida ou parte dela | 🟡 Importante |
| - [ ] | RF-654 | O usuário deve poder registrar o cartão emprestado, gerando uma cobrança por parcela na fatura correspondente | 🟡 Importante |
| - [ ] | RF-655 | O usuário deve poder registrar a data prometida de pagamento sem alterar o prazo original | 🟡 Importante |
| - [ ] | RF-656 | O usuário deve poder somar um novo valor a um empréstimo existente, com histórico | 🟡 Importante |
| - [ ] | RF-657 | O usuário deve poder abater uma dívida sem movimentar dinheiro | 🟡 Importante |
| - [ ] | RF-658 | O usuário deve poder juntar várias dívidas da mesma pessoa em um acordo | 🟡 Importante |
| - [ ] | RF-659 | Ao registrar um empréstimo, o sistema deve avisar se a pessoa tem valor em atraso | 🟡 Importante |
| - [ ] | RF-660 | O usuário deve poder aplicar juros ou correção a uma dívida | 🟢 Desejável |
| - [ ] | RF-661 | O usuário deve poder anexar o comprovante do empréstimo ou pagamento | 🟢 Desejável |
| - [ ] | RF-662 | O usuário deve poder gerar o recibo do empréstimo em PDF | 🟢 Desejável |
| - [ ] | RF-663 | O usuário deve poder controlar empréstimo bancário e financiamento, com parcelas, juros e saldo restante | 🟢 Desejável |
| - [ ] | RF-664 | O sistema deve sugerir um plano para quitar as dívidas | 🟢 Desejável |
| - [ ] | RF-665 | O usuário deve poder registrar o empréstimo de um objeto | 🟢 Desejável |
| - [ ] | RF-666 | O sistema deve indicar quanto o usuário consegue emprestar sem faltar dinheiro | 🟢 Desejável |
| - [ ] | RF-667 | O sistema deve mostrar, só para o usuário, o histórico de pagamento de cada pessoa | 🟢 Desejável |
| - [ ] | RF-837 | O usuário deve poder simular a proposta de acordo de uma dívida e comparar com o que paga hoje | 🟡 Importante |
| - [ ] | RF-838 | Ao aceitar o acordo, as parcelas devem entrar nas contas para confirmar | 🟡 Importante |
---
## 🛒 Módulo 18 — Planejamento de Compra

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-133 | O sistema deve permitir registrar um item desejado com nome, valor e prioridade | 🔴 Essencial |
| - [x] | RF-134 | O sistema deve calcular em quanto tempo o usuário poderá comprar o item baseado na sobra mensal atual | 🔴 Essencial |
| - [x] | RF-135 | O sistema deve simular cenários de compra à vista vs parcelado (com quantidade de parcelas) | 🟡 Importante |
| - [x] | RF-136 | O sistema deve alertar sobre o percentual da renda comprometido com parcelas | 🟡 Importante |
| - [x] | RF-137 | O sistema deve permitir vincular um planejamento de compra a uma meta financeira | 🟢 Desejável |
| - [x] | RF-138 | O sistema deve permitir marcar um item como "comprado" e registrar a transação automaticamente | 🟡 Importante |
| - [ ] | RF-668 | Com vários itens, o prazo deve ser calculado em fila pela prioridade, repartindo a sobra | 🔴 Essencial |
| - [ ] | RF-669 | O alerta de renda comprometida deve considerar as parcelas existentes e o item avaliado | 🟡 Importante |
| - [ ] | RF-670 | Ao marcar como comprado, o usuário deve informar preço real, data, recurso, forma de pagamento e parcelas | 🔴 Essencial |
| - [ ] | RF-671 | A sobra média deve usar apenas meses completos com dados, sem ajustes de saldo | 🟡 Importante |
| - [ ] | RF-672 | Sem renda cadastrada, a compra não deve ser classificada como saudável | 🟡 Importante |
| - [ ] | RF-673 | A simulação deve considerar juros do parcelamento e desconto à vista | 🟡 Importante |
| - [ ] | RF-674 | Ao concluir a meta vinculada, o sistema deve perguntar o que fazer com o dinheiro guardado | 🔴 Essencial |
| - [ ] | RF-675 | O usuário deve poder desfazer uma compra, voltando o item à lista | 🟡 Importante |
| - [ ] | RF-676 | O usuário deve poder reordenar a fila de compras | 🟡 Importante |
| - [ ] | RF-677 | Com uma data desejada, o sistema deve mostrar quanto guardar por mês | 🟡 Importante |
| - [ ] | RF-678 | O sistema deve indicar se a compra cabe hoje, considerando o saldo previsto | 🟡 Importante |
| - [ ] | RF-679 | O item deve aceitar vários preços e lojas, com histórico | 🟡 Importante |
| - [ ] | RF-680 | O item deve aceitar custos extras, como frete e instalação | 🟡 Importante |
| - [ ] | RF-681 | O usuário deve poder ativar uma espera antes de decidir a compra | 🟡 Importante |
| - [ ] | RF-682 | A compra no cartão deve gerar as parcelas nas faturas | 🟡 Importante |
| - [ ] | RF-683 | O usuário deve poder abater do valor a venda do item antigo | 🟡 Importante |
| - [ ] | RF-684 | Ao receber dinheiro extra, o sistema deve sugerir qual item antecipar | 🟡 Importante |
| - [ ] | RF-685 | O usuário deve poder registrar que desistiu e ver quanto economizou | 🟡 Importante |
| - [ ] | RF-686 | O item deve aceitar custos posteriores, como assinatura e seguro | 🟡 Importante |
| - [ ] | RF-687 | O usuário deve poder guardar a nota fiscal e ser avisado antes do fim da garantia | 🟡 Importante |
| - [ ] | RF-688 | O sistema deve avisar o prazo de arrependimento e permitir registrar a devolução | 🟡 Importante |
| - [ ] | RF-689 | O casal ou a casa devem poder compartilhar a lista de compras | 🟢 Desejável |
| - [ ] | RF-690 | O usuário deve poder criar uma lista de presentes com datas | 🟢 Desejável |
| - [ ] | RF-691 | O sistema deve lembrar de épocas boas para comprar | 🟢 Desejável |
| - [ ] | RF-692 | O usuário deve poder agrupar itens em um conjunto com total | 🟢 Desejável |
| - [ ] | RF-693 | O usuário deve poder avaliar depois se a compra valeu a pena | 🟢 Desejável |
| - [ ] | RF-694 | O item deve poder mostrar o preço em horas de trabalho | 🟢 Desejável |
---
## 🚀 Módulo 19 — Onboarding

> **Objetivo:** eliminar o "cold start" — o usuário não pode ver tudo zerado no dia 1. Guiar a carga inicial de dados de forma rápida e opcional.

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-151 | O sistema deve exibir um wizard de onboarding guiado após o primeiro login/cadastro | 🔴 Essencial |
| - [ ] | RF-152 | O sistema deve permitir informar o saldo inicial atual por recurso (dinheiro, poupança, VA, VR, VT) manualmente | 🔴 Essencial |
| - [ ] | RF-153 | O sistema deve permitir selecionar o modo de uso (Estagiário, CLT, PJ/autônomo ou pessoa física) durante o onboarding | 🔴 Essencial |
| - [ ] | RF-154 | O onboarding deve permitir importar extratos (banco, VA, VR, VT), informar saldos manualmente, combinar os dois ou pular a etapa | 🔴 Essencial |
| - [ ] | RF-779 | O onboarding deve ter uma parte essencial no primeiro acesso e uma lista "Complete seu Pulso" com o restante | 🔴 Essencial |
| - [ ] | RF-780 | Toda pergunta deve poder ser pulada, e o que ficar em branco não deve receber data, valor ou perfil padrão | 🔴 Essencial |
| - [ ] | RF-781 | O onboarding deve mostrar o progresso e permitir voltar e continuar de onde parou | 🟡 Importante |
| - [ ] | RF-782 | Tudo o que for respondido no onboarding deve poder ser alterado nas configurações | 🔴 Essencial |
| - [ ] | RF-783 | Quem já usa o Pulso deve receber o convite para o onboarding, sem ser obrigado | 🟡 Importante |
| - [ ] | RF-784 | O onboarding deve perguntar como a pessoa quer ser chamada, a foto e o tema (claro, escuro ou do aparelho) | 🟡 Importante |
| - [ ] | RF-785 | O motivo de uso informado deve mudar os destaques do dashboard e a lista "Complete seu Pulso" | 🟡 Importante |
| - [ ] | RF-786 | O usuário deve poder cadastrar mais de uma fonte de renda | 🔴 Essencial |
| - [ ] | RF-787 | A renda deve ser informada pelo valor líquido, ou por uma média quando varia | 🔴 Essencial |
| - [ ] | RF-788 | A renda deve poder ser dividida em duas ou mais partes, por porcentagem ou valor, cada uma com sua data | 🔴 Essencial |
| - [ ] | RF-789 | Cada data de recebimento deve aceitar dia fixo, dia útil, último dia útil, semanal ou sem data certa | 🔴 Essencial |
| - [ ] | RF-790 | O usuário deve escolher se o recebimento antecipa ou adia quando cair em fim de semana ou feriado | 🟡 Importante |
| - [ ] | RF-791 | Quem é CLT deve poder informar 13º, férias e PLR | 🟡 Importante |
| - [ ] | RF-792 | O usuário deve informar se tem VA, VR, os dois separados, um vale único dividido ou nenhum | 🔴 Essencial |
| - [ ] | RF-793 | No vale único, o usuário deve informar o total e a porcentagem de cada parte, vendo os valores calculados | 🔴 Essencial |
| - [ ] | RF-794 | Mudanças em valor, porcentagem ou data devem valer dali em diante, sem alterar o que já foi lançado | 🔴 Essencial |
| - [ ] | RF-795 | O onboarding deve perguntar o meio de transporte, os dias presenciais e os dados do VT | 🟡 Importante |
| - [ ] | RF-796 | O usuário deve poder cadastrar contas fixas, assinaturas, cartões, parcelamentos e dívidas | 🟡 Importante |
| - [ ] | RF-797 | O sistema deve sugerir renda, contas fixas e assinaturas a partir do extrato importado | 🟡 Importante |
| - [ ] | RF-798 | O onboarding deve oferecer meta, reserva de emergência e orçamento sugerido | 🟡 Importante |
| - [ ] | RF-799 | O usuário deve escolher quando o mês começa (dia 1, por padrão, ou quando recebe) | 🟡 Importante |
| - [ ] | RF-800 | O usuário deve informar com quem divide as despesas | 🟡 Importante |
| - [ ] | RF-801 | O usuário deve poder escolher os módulos que quer ver | 🟡 Importante |
| - [ ] | RF-802 | O usuário deve poder configurar avisos, gamificação, ranking e Google Agenda | 🟡 Importante |
| - [ ] | RF-803 | No aplicativo, o onboarding deve pedir digital, permissões e os apps a ler, sem repetir o que já foi respondido no site | 🟡 Importante |
| - [ ] | RF-804 | Ao começar pelo extrato, o saldo do arquivo deve ser o saldo atual, sem somar os lançamentos de novo | 🔴 Essencial |
| - [ ] | RF-805 | Se o saldo digitado for diferente do saldo do extrato, o sistema deve mostrar a diferença para o usuário escolher | 🔴 Essencial |
| - [ ] | RF-806 | Se o extrato terminar antes de hoje, o sistema deve perguntar o saldo atual e registrar um ajuste | 🟡 Importante |
| - [ ] | RF-807 | Uma renda que já esteja no extrato do mês não deve ser pedida para confirmação de novo | 🟡 Importante |
| - [ ] | RF-808 | O primeiro mês incompleto não deve gerar alerta nem comparação como se fosse um mês cheio | 🟡 Importante |
| - [ ] | RF-809 | A lista "Complete seu Pulso" deve sair do dashboard quando concluída ou dispensada, e continuar acessível nas configurações | 🟡 Importante |
| - [ ] | RF-810 | Ao final, o sistema deve mostrar quanto entra, quanto está comprometido e quanto sobra no mês | 🟡 Importante |
| - [ ] | RF-811 | O sistema deve apresentar os termos de uso e registrar o aceite | 🔴 Essencial |
| - [ ] | RF-812 | A leitura de notificações só deve começar após consentimento explícito e explicado | 🔴 Essencial |
| - [ ] | RF-813 | A equipe deve saber quando a API, os avisos agendados ou a leitura de notificações falharem, sem expor dados financeiros | 🔴 Essencial |
| - [ ] | RF-814 | Telas vazias devem indicar o primeiro passo | 🟡 Importante |
| - [ ] | RF-815 | O sistema deve ter ajuda com perguntas frequentes | 🟡 Importante |
| - [ ] | RF-816 | Após uma nova versão com mudança perceptível, o usuário deve ver um aviso "O que mudou", que pode ser fechado | 🟡 Importante |
| - [ ] | RF-817 | A cada atualização publicada com novidades, o "O que mudou" deve aparecer uma vez para cada pessoa, em qualquer aparelho; não aparece para conta nova nem sobre o onboarding, e junta as atualizações ainda não vistas | 🟡 Importante |
| - [ ] | RF-818 | O usuário deve poder reabrir as novidades nas configurações | 🟢 Desejável |
| - [ ] | RF-819 | O usuário deve poder buscar lançamentos, metas e dívidas em um só lugar | 🟢 Desejável |

> **Nota (dez/2026):** RF-811 a RF-819 atravessam o produto e foram registrados junto do onboarding. Épico: [PULSO-EPIC-027](../../../Hyperion/.github/cards/epics/PULSO-EPIC-027.md).
---
## 📥 Módulo 20 — Importação de Dados

> **Objetivo:** ser o "Open Banking dos pobres" — carga inicial e recorrente de transações a partir de arquivos, sem custo de integração bancária. Usado tanto no onboarding quanto continuamente.

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [x] | RF-155 | O sistema deve permitir importar extrato bancário nos formatos PDF, OFX e CSV | 🔴 Essencial |
| - [x] | RF-156 | O sistema deve permitir importar extratos de VA, VR e VT (CSV/planilha/PDF), atribuindo as transações ao recurso correto | 🟡 Importante |
| - [x] | RF-157 | O sistema deve exibir um preview editável das transações detectadas antes de confirmar a importação | 🔴 Essencial |
| - [x] | RF-158 | O sistema deve detectar e sinalizar transações potencialmente duplicadas (mesma data, valor e descrição), permitindo ignorá-las | 🔴 Essencial |
| - [x] | RF-159 | O sistema deve categorizar automaticamente as transações importadas por regras de descrição (ex: "IFOOD" → Alimentação), aprendendo com ajustes do usuário | 🟡 Importante |
| - [x] | RF-160 | O sistema deve permitir o mapeamento manual de colunas (data, valor, descrição) para CSVs de formato desconhecido | 🟡 Importante |
| - [ ] | RF-695 | Uma linha com suspeita de duplicidade deve vir desmarcada, e o usuário decide se ela entra | 🔴 Essencial |
| - [ ] | RF-696 | O sistema deve propor conciliar uma linha importada com um lançamento já feito à mão | 🔴 Essencial |
| - [ ] | RF-697 | Em arquivos OFX, uma transferência recebida não deve virar despesa | 🟡 Importante |
| - [ ] | RF-698 | O sistema deve reconhecer a codificação do arquivo e preservar os acentos | 🟡 Importante |
| - [ ] | RF-699 | Valores com separador de milhar e sem centavos devem ser interpretados corretamente | 🔴 Essencial |
| - [ ] | RF-700 | A importação de arquivos grandes deve ser concluída sem falhar | 🟡 Importante |
| - [ ] | RF-701 | O usuário deve poder ver o histórico e desfazer uma importação | 🔴 Essencial |
| - [ ] | RF-702 | O mapeamento deve aceitar colunas separadas de débito e crédito | 🟡 Importante |
| - [ ] | RF-703 | Antes de enviar um PDF à IA pela primeira vez, o sistema deve avisar o usuário | 🟡 Importante |
| - [ ] | RF-704 | A prévia deve mostrar as linhas que não foram entendidas e o motivo | 🟡 Importante |
| - [ ] | RF-705 | O sistema deve reconhecer transferências entre recursos do usuário e pagamento de fatura | 🟡 Importante |
| - [ ] | RF-706 | Na prévia, o usuário deve poder mudar a categoria de várias linhas de uma vez | 🟡 Importante |
| - [ ] | RF-707 | O sistema deve lembrar o formato de arquivo de cada banco | 🟡 Importante |
| - [ ] | RF-708 | O usuário deve poder importar vários arquivos de uma vez | 🟡 Importante |
| - [ ] | RF-709 | O usuário deve poder importar também pela tela de Transações | 🟡 Importante |
| - [ ] | RF-710 | O sistema deve sugerir contas recorrentes e assinaturas encontradas no arquivo | 🟡 Importante |
| - [ ] | RF-711 | O usuário deve poder anotar um lançamento sem alterar a descrição original do banco | 🟡 Importante |
| - [ ] | RF-712 | Cada lançamento importado deve mostrar o arquivo e a data da importação | 🟡 Importante |
| - [ ] | RF-713 | O horário e o destinatário presentes no arquivo devem ser guardados | 🟡 Importante |
| - [ ] | RF-714 | Ao final da importação, o sistema deve mostrar a diferença entre o saldo do banco e o do Pulso antes de ajustar | 🟡 Importante |
| - [ ] | RF-715 | O sistema deve avisar quando houver período sem importação entre dois arquivos | 🟡 Importante |
| - [ ] | RF-716 | O usuário deve poder marcar um tipo de linha para vir desmarcado nas próximas importações | 🟡 Importante |
| - [ ] | RF-717 | O usuário deve poder trazer o histórico de outro aplicativo ou planilha | 🟢 Desejável |
| - [ ] | RF-718 | O usuário deve poder ativar um lembrete mensal de importação | 🟢 Desejável |
| - [ ] | RF-719 | O usuário deve poder compartilhar o arquivo do banco direto para o Pulso | 🟢 Desejável |
| - [ ] | RF-720 | O arquivo original da importação deve poder ser guardado | 🟢 Desejável |
| - [ ] | RF-721 | O sistema deve mostrar um resumo depois da importação | 🟢 Desejável |

**Fluxo previsto:** upload → parse (OFX nativo / CSV com detecção de delimitador e encoding) → normalização → dedupe (hash de data+valor+descrição, comparando com transações existentes) → categorização por regras → **preview editável** → confirmação → gravação em lote. Regras de categorização ficam num dicionário editável por usuário (alimenta o RF-141).

**Status atual (ago/2026):** `POST /importacoes/analisar` + `POST /importacoes/confirmar` · parsers OFX/CSV/XLSX · PDF via **Gemini** (`GEMINI_API_KEY_PDF`) · preview editável no dashboard · dedupe RF-158 · categorização inicial por regras + histórico (RF-141).

---
## 💳 Módulo 21 — Cartão de Crédito e Faturas

> **Objetivo:** cobrir o maior gap funcional para o público brasileiro — parcelamento e fatura. Integra-se ao Calendário (vencimento) e ao Planejamento de Compra (RF-135).

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-161 | O sistema deve permitir cadastrar um cartão de crédito com nome, limite, dia de fechamento e dia de vencimento | 🔴 Essencial |
| - [ ] | RF-162 | O sistema deve permitir registrar uma compra no cartão, à vista ou parcelada (informando o número de parcelas) | 🔴 Essencial |
| - [ ] | RF-163 | O sistema deve gerar automaticamente as parcelas futuras, alocando cada uma na fatura correspondente | 🔴 Essencial |
| - [ ] | RF-164 | O sistema deve consolidar as despesas do cartão em faturas mensais, respeitando a data de fechamento | 🔴 Essencial |
| - [ ] | RF-165 | O sistema deve exibir o limite disponível do cartão (limite – fatura atual – parcelas futuras comprometidas) | 🟡 Importante |
| - [ ] | RF-166 | O sistema deve exibir o vencimento da fatura no calendário financeiro | 🟡 Importante |
| - [ ] | RF-167 | O sistema deve permitir marcar a fatura como paga, debitando o valor do recurso escolhido sem contar o gasto uma segunda vez | 🔴 Essencial |
| - [ ] | RF-168 | O sistema deve sugerir o "melhor dia de compra" com base na data de fechamento da fatura | 🟢 Desejável |
| - [ ] | RF-228 | O sistema deve permitir cadastrar um parcelamento já em andamento, informando a parcela atual e o total (ex.: 4ª de 10) | 🔴 Essencial |
| - [ ] | RF-229 | O sistema deve permitir editar, cancelar e estornar uma compra no cartão, definindo o efeito sobre as parcelas | 🔴 Essencial |
| - [ ] | RF-230 | O sistema deve permitir cadastrar mais de um cartão e arquivar os que não são mais usados | 🟡 Importante |
| - [ ] | RF-231 | O sistema deve permitir mover uma compra para outra fatura | 🟡 Importante |
| - [ ] | RF-232 | O sistema deve alertar sobre o fechamento da fatura, o vencimento e o limite perto do fim | 🟡 Importante |
| - [ ] | RF-233 | O sistema deve permitir cadastrar assinaturas cobradas no cartão, que aparecem todo mês para o usuário confirmar | 🟡 Importante |
| - [ ] | RF-234 | O sistema deve permitir pagar parte da fatura, levando o restante para a próxima com os juros informados pelo usuário | 🟡 Importante |
| - [ ] | RF-235 | O sistema deve permitir antecipar parcelas | 🟢 Desejável |
| - [ ] | RF-236 | O sistema deve permitir importar a fatura do cartão em PDF ou OFX | 🟢 Desejável |
| - [ ] | RF-237 | O assistente deve registrar compras no cartão em linguagem natural (ex.: "300 em 3x no Nubank") | 🟢 Desejável |
| - [ ] | RF-238 | O sistema deve permitir dividir uma compra do cartão com outras pessoas, gerando cobranças em Dívidas a cada parcela | 🟡 Importante |
| - [ ] | RF-239 | O sistema deve exibir o valor comprometido nas próximas 12 faturas e quando cada parcelamento termina | 🟡 Importante |
| - [ ] | RF-240 | O sistema deve permitir conferir a fatura, marcando as compras e comparando com o total informado pelo banco | 🟡 Importante |
| - [ ] | RF-241 | O sistema deve permitir definir uma meta de gasto por fatura, independente do limite do cartão | 🟡 Importante |
| - [ ] | RF-242 | O sistema deve separar anuidade, juros e IOF e exibir quanto o cartão custa por ano | 🟢 Desejável |
| - [ ] | RF-243 | O sistema deve permitir registrar compras em moeda estrangeira, convertendo pela cotação | 🟢 Desejável |
| - [ ] | RF-244 | O sistema deve permitir identificar o cartão adicional ou a pessoa que fez cada compra | 🟢 Desejável |
| - [ ] | RF-245 | O sistema deve exibir o total das assinaturas do cartão por mês e por ano | 🟢 Desejável |
| - [ ] | RF-246 | O sistema deve permitir anotar manualmente o cashback e os pontos do cartão | 🟢 Desejável |
| - [ ] | RF-247 | O sistema deve permitir filtrar e buscar compras por cartão em Transações e Relatórios, inclusive na exportação | 🟡 Importante |
| - [ ] | RF-248 | Mudanças de fechamento, vencimento ou limite devem valer apenas para as próximas faturas | 🟡 Importante |
| - [ ] | RF-249 | Os dados de cartão devem entrar no download dos dados e na exclusão da conta | 🔴 Essencial |
| - [ ] | RF-250 | O sistema deve indicar qual cartão dá mais prazo para pagar uma compra feita hoje | 🟢 Desejável |
| - [ ] | RF-251 | O sistema deve exibir quanto da renda do mês está comprometido com faturas, inclusive nos insights | 🟡 Importante |
| - [ ] | RF-823 | O sistema deve avisar sobre cobrança repetida ou estranha no cartão, para o usuário confirmar se foi ele | 🟡 Importante |
| - [ ] | RF-824 | O sistema deve explicar como contestar a compra que o usuário não reconhece | 🟡 Importante |
| - [ ] | RF-825 | O usuário deve poder simular quanto economiza ao adiantar parcelas, com o desconto informado pelo banco | 🟢 Desejável |

**Regras de negócio**

- Cada parcela conta como gasto no mês do vencimento da fatura em que cai, por categoria, sem um saldo de cartão separado. Pagar a fatura movimenta o dinheiro, mas não é um novo gasto.
- Uma compra parcelada consome o limite pelo valor total no momento da compra.
- Compra feita no dia do fechamento entra na fatura seguinte; exceções são resolvidas movendo a compra (RF-231).
- O pagamento parcial (RF-234) faz parte da primeira versão. Os juros são digitados pelo usuário, sem cálculo automático.
- Sem Open Banking ou Open Finance: os dados entram por cadastro manual, assistente ou arquivo.

**Segunda fase:** RF-235 a RF-237, RF-242 a RF-246 e RF-250.

Épico: [PULSO-EPIC-022](../../../Hyperion/.github/cards/epics/PULSO-EPIC-022.md).
---
## 👨‍👩‍👧 Módulo 23 — Modo Casal/Família

> **Objetivo:** finanças compartilhadas **contínuas** (diferente de Grupos, que é focado em viagem/evento pontual). **Reaproveita** a infraestrutura de Grupos (membros, convites, papéis, notificações) via um tipo de espaço `FAMILIA`.

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-174 | O sistema deve permitir criar um espaço financeiro compartilhado contínuo (casal ou família) | 🟡 Importante |
| - [ ] | RF-175 | O sistema deve distinguir despesas compartilhadas de despesas individuais dentro do espaço | 🟡 Importante |
| - [ ] | RF-176 | O sistema deve permitir dividir as despesas compartilhadas de forma igualitária ou proporcional à renda de cada membro | 🟢 Desejável |
| - [ ] | RF-177 | O sistema deve exibir uma visão consolidada do orçamento familiar, preservando a privacidade dos dados individuais de cada membro | 🟡 Importante |
| - [ ] | RF-178 | O sistema deve permitir cadastrar despesas fixas/recorrentes compartilhadas (aluguel, mercado, contas), que aparecem todo mês já rateadas entre os membros, para confirmar o pagamento | 🟡 Importante |
| - [ ] | RF-179 | O sistema deve exibir o acerto de contas do espaço (quem deve a quem) e permitir marcar as quitações | 🟡 Importante |
| - [ ] | RF-281 | O sistema deve permitir marcar um lançamento como da casa, inclusive compra no cartão, sem lançar duas vezes | 🔴 Essencial |
| - [ ] | RF-282 | O sistema deve permitir definir uma divisão padrão por categoria | 🟡 Importante |
| - [ ] | RF-283 | O sistema deve permitir definir quem paga cada conta e avisar essa pessoa | 🟡 Importante |
| - [ ] | RF-284 | O sistema deve fechar o mês do espaço com um resumo e um único acerto | 🔴 Essencial |
| - [ ] | RF-285 | O sistema deve permitir metas compartilhadas do espaço | 🟡 Importante |
| - [ ] | RF-286 | O sistema deve tratar o histórico e as pendências quando alguém sai do espaço | 🔴 Essencial |
| - [ ] | RF-287 | O sistema deve permitir escolher e trocar o jeito de organizar: acerto no fim do mês, caixinha comum ou repasse a quem paga | 🔴 Essencial |
| - [ ] | RF-288 | O sistema deve oferecer os tipos de espaço casal, família e república | 🟡 Importante |
| - [ ] | RF-289 | O sistema deve permitir adicionar pelo nome uma pessoa sem conta e vinculá-la quando ela entrar | 🟡 Importante |
| - [ ] | RF-290 | Mudanças na divisão devem valer apenas dali em diante | 🟡 Importante |
| - [ ] | RF-291 | O sistema deve permitir contestar um lançamento, com comentário, antes do acerto | 🟡 Importante |
| - [ ] | RF-292 | O sistema deve registrar quem criou, editou ou apagou cada item do espaço | 🟡 Importante |
| - [ ] | RF-293 | Os dados do espaço devem entrar no download e na exclusão da conta, sem apagar o histórico de quem fica | 🔴 Essencial |
| - [ ] | RF-294 | O sistema deve permitir uma caixinha comum, com aportes e gastos | 🟡 Importante |
| - [ ] | RF-295 | O sistema deve permitir dividir uma despesa apenas entre alguns membros | 🔴 Essencial |
| - [ ] | RF-296 | O sistema deve permitir cadastrar a chave Pix para quem deve copiar no acerto e marcar como pago | 🟡 Importante |
| - [ ] | RF-297 | O sistema deve exibir quanto a casa custa no mês por categoria, comparado com o anterior, e quem contribuiu com quanto | 🟡 Importante |
| - [ ] | RF-298 | O sistema deve avisar sobre novo lançamento, contestação, vencimento e acerto pendente, cada aviso podendo ser desligado | 🟡 Importante |
| - [ ] | RF-299 | O sistema deve permitir cadastrar dependentes sem conta e ver quanto cada um custa | 🟢 Desejável |
| - [ ] | RF-300 | O sistema deve permitir registrar e acompanhar mesada | 🟢 Desejável |
| - [ ] | RF-301 | O assistente deve registrar despesas da casa em linguagem natural (ex.: "mercado 200, é da casa") | 🟢 Desejável |
| - [ ] | RF-302 | O sistema deve oferecer uma lista de compras do espaço, que vira despesa ao ser concluída | 🟢 Desejável |
| - [ ] | RF-829 | A casa deve ter um rodízio de tarefas, com a vez de cada pessoa | 🟢 Desejável |
| - [ ] | RF-830 | A casa deve ter uma lista de manutenções com data e lembrete | 🟢 Desejável |
| - [ ] | RF-831 | A casa deve guardar o contrato de aluguel, com vencimento e estimativa de reajuste | 🟡 Importante |
| - [ ] | RF-832 | A casa deve mostrar o consumo de luz, água e gás mês a mês | 🟢 Desejável |

**Regras de negócio**

- O Pulso não impõe um jeito de dividir: tipo, organização e proporções são editáveis.
- Os outros membros veem só o que foi marcado como da casa; salário, saldo e gastos pessoais ficam invisíveis.
- A divisão proporcional usa porcentagens; sugerir pela renda exige autorização de todos os envolvidos.
- No orçamento pessoal entra só a parte de cada um; o que foi adiantado vira valor a receber.
- Uma pessoa pode participar de mais de um espaço.
- Sem integração com banco: a chave Pix só é copiada e aparece apenas para os membros do espaço.
- A sobra de centavos fica com quem pagou.
- Lançamento contestado fica fora do acerto até ser resolvido.
- Mês já fechado não muda; a correção entra no seguinte.
- Só quem criou o lançamento ou um administrador pode editar.
- Quem sai com pendência continua com ela registrada.

**Segunda fase:** RF-299 a RF-302. O veículo compartilhado já é o RF-275.

Épico: [PULSO-EPIC-024](../../../Hyperion/.github/cards/epics/PULSO-EPIC-024.md).

> **Nota de arquitetura (jul/2026):** um mesmo motor de "espaços compartilhados" atende Grupos (`tipo = VIAGEM`, pontual) e Casal/Família (`tipo = FAMILIA`, contínuo). Convites, papéis (admin/membro), notificações e a separação estrita entre finanças pessoais e compartilhadas (RF-098) são herdados de Grupos; as telas e regras de rateio recorrente são específicas do modo Família.

---
## 📱 Módulo 24 — Aplicativo Mobile e Notificações

> **Objetivo:** aplicativo Android em React Native com Expo, completo como o site, sobre a mesma API e o mesmo banco, disponível também sem internet e capaz de ler as notificações de bancos e vales.

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-180 | O sistema deve ser instalável como PWA (manifest + service worker), permitindo "adicionar à tela inicial" em mobile e desktop | 🟡 Importante |
| - [ ] | RF-183 | O sistema deve enviar notificações push no aplicativo para eventos financeiros relevantes (fatura a vencer, meta atingida, orçamento estourado, VA/VR/VT acabando) | 🟡 Importante |
| - [ ] | RF-184 | O sistema deve permitir ao usuário gerenciar quais tipos de notificação push deseja receber | 🟢 Desejável |
| - [ ] | RF-201 | O sistema deve contar com um aplicativo Android em React Native (Expo), reutilizando a API e o banco existentes | 🟡 Importante |
| - [ ] | RF-202 | O aplicativo mobile deve permitir login com Google de forma nativa (ID token) | 🟡 Importante |
| - [ ] | RF-203 | A homepage deve oferecer o download do APK Android, única forma de distribuição, com versão e instruções de instalação | 🟡 Importante |
| - [ ] | RF-204 | A API deve validar ID tokens do Google emitidos para os clientes mobile (Android) e iniciar a sessão do usuário (GOOGLE_MOBILE_CLIENT_IDS) | 🟡 Importante |
| - [ ] | RF-313 | O aplicativo Android deve permitir destravar a sessão com a biometria do aparelho, mantendo senha ou Google como alternativa | 🟡 Importante |
| - [ ] | RF-722 | O aplicativo deve oferecer todas as funções do site, entregues em ondas | 🟡 Importante |
| - [ ] | RF-723 | A tela inicial do aplicativo deve mostrar o dashboard completo, com o saldo no topo | 🔴 Essencial |
| - [ ] | RF-724 | O aplicativo deve ter barra inferior com Início, Transações, lançar (+), Pendentes e Mais | 🟡 Importante |
| - [ ] | RF-725 | Segurar o ícone do aplicativo deve oferecer o atalho "Lançar gasto" | 🟡 Importante |
| - [ ] | RF-726 | O aplicativo deve oferecer um widget com o saldo e um botão de lançar | 🟡 Importante |
| - [ ] | RF-727 | O aplicativo deve oferecer um botão nos atalhos rápidos do Android | 🟢 Desejável |
| - [ ] | RF-728 | O aplicativo deve abrir mostrando os últimos dados e permitir puxar para atualizar | 🟡 Importante |
| - [ ] | RF-729 | O tema do aplicativo deve seguir o do celular | 🟢 Desejável |
| - [ ] | RF-730 | O aplicativo deve guiar o usuário, passo a passo, na liberação das permissões | 🔴 Essencial |
| - [ ] | RF-731 | Mudanças que não mexem na parte nativa devem chegar sem instalar outro APK | 🟡 Importante |
| - [ ] | RF-732 | O aplicativo deve avisar quando houver versão nova e exigir a atualização quando a instalada não for mais compatível | 🔴 Essencial |
| - [ ] | RF-733 | O aplicativo deve registrar erros sem incluir dados financeiros | 🟡 Importante |
| - [ ] | RF-734 | O aplicativo deve ler apenas as notificações dos apps que o usuário escolher | 🔴 Essencial |
| - [ ] | RF-735 | O aplicativo deve reconhecer valor e tipo em notificações de qualquer banco ou vale | 🔴 Essencial |
| - [ ] | RF-736 | Regras específicas por banco e vale devem poder ser atualizadas pelo servidor, sem novo APK | 🟡 Importante |
| - [ ] | RF-737 | Uma notificação não entendida deve virar pendente com o texto original, e o aplicativo deve aprender com a resposta | 🟡 Importante |
| - [ ] | RF-738 | A notificação lida deve virar um pendente, que só altera o saldo depois de confirmado, com o saldo "com pendentes" exibido à parte | 🔴 Essencial |
| - [ ] | RF-739 | O usuário deve ser avisado na hora, com Confirmar e Editar, podendo trocar para um resumo no fim do dia | 🟡 Importante |
| - [ ] | RF-740 | O usuário deve ligar cada app lido a uma conta, cartão ou vale | 🔴 Essencial |
| - [ ] | RF-741 | O texto original da notificação deve ser guardado no lançamento | 🔴 Essencial |
| - [ ] | RF-742 | A categoria dos pendentes deve aprender com os ajustes do usuário | 🟡 Importante |
| - [ ] | RF-743 | Avisos de apps diferentes com o mesmo valor e horário próximo devem virar um único pendente, priorizando o banco, guardando os dois textos e permitindo separar | 🔴 Essencial |
| - [ ] | RF-744 | O aplicativo deve distinguir crédito, débito, VA, VR, parcelada, Pix recebido, pagamento de fatura e recarga de vale | 🔴 Essencial |
| - [ ] | RF-745 | Saída de uma conta do usuário e entrada em outra, com o mesmo valor, deve ser tratada como transferência | 🟡 Importante |
| - [ ] | RF-746 | Um estorno deve ser ligado à compra original | 🟡 Importante |
| - [ ] | RF-747 | Compra recusada, propaganda e código de segurança devem ser ignorados, sem salvar nem enviar o conteúdo | 🔴 Essencial |
| - [ ] | RF-748 | Um Pix recebido que bata com uma divisão ou dívida em aberto deve gerar a pergunta se é esse pagamento | 🟡 Importante |
| - [ ] | RF-749 | Quando a notificação informar o saldo do vale, o sistema deve compará-lo com o do Pulso | 🟡 Importante |
| - [ ] | RF-750 | O usuário deve poder colar o texto de uma notificação no site para gerar um pendente | 🟡 Importante |
| - [ ] | RF-751 | O usuário deve poder dividir uma compra direto do pendente | 🟡 Importante |
| - [ ] | RF-752 | O usuário deve poder marcar um pendente como gasto de grupo, viagem ou veículo | 🟡 Importante |
| - [ ] | RF-753 | O usuário deve poder anexar foto e anotação a um pendente | 🟡 Importante |
| - [ ] | RF-754 | O usuário deve poder compartilhar um comprovante do app do banco para o Pulso | 🟡 Importante |
| - [ ] | RF-755 | O aplicativo deve avisar quando a leitura de notificações parar | 🔴 Essencial |
| - [ ] | RF-756 | O usuário deve poder ver o que foi lido, juntado e ignorado | 🟡 Importante |
| - [ ] | RF-757 | O usuário deve poder pausar a leitura | 🟡 Importante |
| - [ ] | RF-758 | Pendentes parados devem gerar lembrete e nunca ser apagados sozinhos | 🟡 Importante |
| - [ ] | RF-759 | O usuário deve poder lançar um gasto falando | 🟢 Desejável |
| - [ ] | RF-760 | O aplicativo deve ler o QR code da nota fiscal e trazer os itens da compra | 🟢 Desejável |
| - [ ] | RF-761 | O usuário deve poder simular uma compra ("Posso comprar?") e ver o impacto no mês | 🟢 Desejável |
| - [ ] | RF-762 | O sistema deve avisar gasto fora do normal ou assinatura que ficou mais cara | 🟢 Desejável |
| - [ ] | RF-764 | O aplicativo deve permitir consultar sem internet tudo o que já foi sincronizado | 🔴 Essencial |
| - [ ] | RF-765 | O usuário deve poder lançar despesas e receitas sem internet, e editar ou apagar o que ainda não foi enviado | 🔴 Essencial |
| - [ ] | RF-766 | Sem internet, o saldo deve considerar o que está na fila e mostrar a hora da última atualização | 🟡 Importante |
| - [ ] | RF-767 | A fila deve ser enviada quando a internet voltar, ou a pedido, sem gravar o mesmo lançamento duas vezes | 🔴 Essencial |
| - [ ] | RF-768 | Um lançamento recusado pelo servidor não deve ser perdido e deve ficar marcado para correção | 🔴 Essencial |
| - [ ] | RF-769 | Sessão vencida deve manter a fila, e outra pessoa no mesmo celular não deve ver os dados de quem saiu | 🔴 Essencial |
| - [ ] | RF-770 | Um lançamento da fila com o mesmo valor e data de um já feito no site deve gerar a pergunta se é o mesmo | 🟡 Importante |
| - [ ] | RF-771 | O aplicativo deve avisar antes de sair da conta com lançamentos não enviados | 🟡 Importante |
| - [ ] | RF-772 | Os dados guardados no celular devem ser criptografados e apagados ao sair da conta | 🔴 Essencial |
| - [ ] | RF-773 | O aplicativo deve pedir a digital depois de alguns minutos sem uso, podendo ser desligado | 🟡 Importante |
| - [ ] | RF-774 | Na tela bloqueada, o aviso de compra não deve mostrar o valor, salvo se o usuário permitir | 🟡 Importante |
| - [ ] | RF-775 | Os valores não devem aparecer na tela de aplicativos recentes | 🟡 Importante |
| - [ ] | RF-776 | O usuário deve poder desconectar o celular pelo site, removendo o acesso e os dados na próxima conexão | 🟡 Importante |
| - [ ] | RF-777 | O aplicativo deve avisar faturas e contas vencendo mesmo sem internet | 🟡 Importante |
| - [ ] | RF-778 | As notificações do Pulso devem respeitar o "ocultar valores" e um horário de silêncio | 🟡 Importante |

> **Nota (dez/2026):** a biometria (RF-313) só destrava a sessão guardada no aparelho; não é uma nova forma de cadastro. Não há plano de publicar na App Store, por isso o login com a Apple ficou fora.

> **Nota (dez/2026):** RF-181 (offline na PWA) e RF-182 (Web Push) saíram: o aplicativo cobre os dois. Sem Play Store, App Store ou conta de desenvolvedor no Google. **Segunda fase:** RF-759 a RF-763. Épico: [PULSO-EPIC-026](../../../Hyperion/.github/cards/epics/PULSO-EPIC-026.md).

> **Nota (jul/2026):** o envio dos push de eventos agendados (fatura, dívida, orçamento) reutiliza os mesmos jobs migrados para GitHub Actions. A geração de conteúdo continua rule-based, sem custo de LLM.

---
## 🚗 Módulo 25 — Veículos & FIPE

> **Objetivo:** dar ao usuário a visão do **Custo Total de Propriedade (TCO)** do veículo — não só a parcela, mas o quanto o carro *realmente* sangra por mês (depreciação invisível + combustível + IPVA + seguro + manutenção). O grande diferencial é responder à pergunta que quase todo mundo erra: *"quanto meu carro me custa de verdade?"* e *"vale a pena trocar?"*.
>
> **Filosofia de custo:** 100% gratuito. Tabela FIPE via **BrasilAPI** ou **Parallelum/FIPE** (grátis) com **cache agressivo** (a FIPE atualiza 1×/mês, então o valor de um modelo é consultado no máximo mensalmente). Preço de combustível informado pelo usuário. Sem dependências pagas.

### A) Cadastro e valor de mercado

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-185 | O sistema deve permitir cadastrar um veículo (marca, modelo, ano e versão via FIPE; placa e apelido opcionais) | 🔴 Essencial |
| - [ ] | RF-186 | O sistema deve buscar e exibir o valor FIPE atual do veículo cadastrado | 🔴 Essencial |
| - [ ] | RF-187 | O sistema deve registrar o histórico mensal do valor FIPE e exibir a curva de desvalorização do veículo ao longo do tempo | 🟡 Importante |
| - [ ] | RF-188 | O sistema deve estimar a depreciação projetada (quanto o veículo deve valer em 12/24/36 meses) com base na tendência do histórico FIPE | 🟢 Desejável |

### B) Custos recorrentes e custo mensal médio (coração do módulo)

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-189 | O sistema deve permitir registrar despesas do veículo por tipo (combustível, manutenção, seguro, IPVA, licenciamento, estacionamento, multas, financiamento) | 🔴 Essencial |
| - [ ] | RF-190 | O sistema deve calcular o custo mensal médio do veículo, consolidando a média histórica de gastos recorrentes somada à depreciação mensal estimada | 🔴 Essencial |
| - [ ] | RF-191 | O sistema deve permitir registrar abastecimentos (litros, valor pago, hodômetro) e calcular consumo médio (km/l) e custo por km rodado | 🟡 Importante |
| - [ ] | RF-192 | O sistema deve estimar o IPVA anual com base no valor FIPE e na alíquota do estado do usuário | 🟢 Desejável |

### C) Manutenção e documentos (integra com Calendário/Lembretes)

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-193 | O sistema deve permitir registrar manutenções programadas (ex: troca de óleo a cada X km, revisões) com alerta por quilometragem ou data | 🟡 Importante |
| - [ ] | RF-194 | O sistema deve registrar vencimentos do veículo (IPVA, licenciamento, seguro) e exibi-los no Calendário Financeiro e via lembrete/push | 🟡 Importante |

### D) Comparativo e decisão de compra/troca

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-195 | O sistema deve comparar dois ou mais veículos (que possuo × que pretendo comprar) lado a lado: custo mensal médio, custo por km, depreciação e gasto anual estimado | 🔴 Essencial |
| - [ ] | RF-196 | O sistema deve simular a troca de veículo: valor de venda do atual (FIPE) + entrada + financiamento do novo, exibindo o impacto no orçamento mensal | 🟡 Importante |
| - [ ] | RF-197 | O sistema deve permitir vincular a intenção de compra de um veículo a uma meta (RF-142) e ao Planejamento de Compra (RF-135) | 🟢 Desejável |

### E) Uso no dia a dia e integrações

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-252 | O sistema deve registrar o financiamento do veículo atual e exibir parcelas, saldo devedor e quanto sobraria vendendo hoje | 🟡 Importante |
| - [ ] | RF-253 | O sistema deve permitir informar valor de compra, IPVA e seguro de um veículo que o usuário já possui | 🔴 Essencial |
| - [ ] | RF-254 | O sistema deve permitir atualizar a quilometragem do veículo | 🔴 Essencial |
| - [ ] | RF-255 | O sistema deve aceitar carros e motos, mais de um veículo por usuário, e permitir marcar como vendido | 🔴 Essencial |
| - [ ] | RF-256 | O sistema deve permitir marcar o veículo em um gasto de Transações ou do cartão, sem lançar duas vezes | 🟡 Importante |
| - [ ] | RF-257 | Os dados de veículos devem entrar no download dos dados e na exclusão da conta | 🔴 Essencial |
| - [ ] | RF-258 | O sistema deve sugerir um plano de manutenção editável para carro e para moto | 🟡 Importante |
| - [ ] | RF-259 | O sistema deve registrar o tipo de combustível (flex, gasolina, álcool, diesel, GNV, elétrico ou híbrido) | 🔴 Essencial |
| - [ ] | RF-260 | O sistema deve avisar todo mês quanto o valor FIPE do veículo mudou | 🟡 Importante |
| - [ ] | RF-261 | O sistema deve guardar a ficha do veículo: óleo, filtros, pneus e calibragem, bateria, velas e relação | 🟡 Importante |
| - [ ] | RF-262 | O sistema deve abrir, já preenchida, a busca de um item da ficha nas lojas escolhidas pelo usuário | 🟡 Importante |
| - [ ] | RF-263 | O sistema deve registrar quanto e onde o usuário pagou por cada item da ficha | 🟢 Desejável |
| - [ ] | RF-264 | O módulo de Viagens deve estimar o combustível pelo consumo do veículo do usuário | 🟡 Importante |
| - [ ] | RF-265 | O sistema deve registrar a garantia de peças e serviços e avisar antes de vencer | 🟡 Importante |
| - [ ] | RF-266 | O sistema deve registrar a oficina de cada serviço, com a avaliação do usuário | 🟢 Desejável |
| - [ ] | RF-267 | O assistente deve registrar abastecimentos em linguagem natural (ex.: "abasteci 150 com 28 litros, 45.300 km") | 🟢 Desejável |
| - [ ] | RF-268 | O sistema deve exibir custo do mês e próxima manutenção no dashboard e nos insights, alertando quando o consumo piorar | 🟡 Importante |
| - [ ] | RF-277 | O sistema deve registrar a venda do veículo e exibir quanto ele custou no total, da compra à venda | 🟡 Importante |
| - [ ] | RF-278 | O sistema deve considerar transferência, emplacamento e vistoria na simulação de compra e troca | 🟡 Importante |
| - [ ] | RF-279 | O sistema deve lembrar o usuário de atualizar a quilometragem | 🟡 Importante |
| - [ ] | RF-280 | O sistema deve reunir os dados de emergência do veículo: seguradora, guincho, apólice e franquia | 🟢 Desejável |

### F) Segunda fase

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-269 | O sistema deve comparar o custo real de ter o veículo com o de usar aplicativo e ônibus | 🟢 Desejável |
| - [ ] | RF-270 | O sistema deve indicar se compensa álcool ou gasolina pelo consumo do veículo | 🟢 Desejável |
| - [ ] | RF-271 | O sistema deve permitir dividir o custo de uma carona ou viagem com o grupo | 🟢 Desejável |
| - [ ] | RF-272 | O sistema deve avisar o vencimento da CNH e o prazo de desconto de multas | 🟢 Desejável |
| - [ ] | RF-273 | O sistema deve gerar um PDF com o histórico de manutenções para a venda do veículo | 🟢 Desejável |
| - [ ] | RF-274 | O sistema deve comparar o ganho com o custo por km para quem usa o veículo no trabalho | 🟢 Desejável |
| - [ ] | RF-275 | O sistema deve permitir dividir os custos de um veículo compartilhado | 🟢 Desejável |
| - [ ] | RF-276 | O sistema deve permitir informar cotações de seguro e revisão de um veículo antes da compra e usá-las no comparativo | 🟢 Desejável |
| - [ ] | RF-840 | O sistema deve calcular quanto custa uma ida e volta com o veículo do usuário | 🟢 Desejável |

**Regras de negócio**

- Desvalorização não é gasto do orçamento; aparece só no custo real do veículo.
- Informar litros e quilometragem no abastecimento é opcional.
- A placa serve só como apelido. Caminhões ficam fora.
- No custo real, do financiamento entram só os juros.
- A média usa os últimos 12 meses; sem histórico, os valores informados no cadastro.
- A manutenção vence pelo que chegar primeiro, km ou data.
- Veículo vendido é arquivado, não apagado.
- Sem quilometragem atualizada, o alerta usa a data.
- A projeção de desvalorização compara o mesmo veículo em anos-modelo diferentes, porque o histórico gratuito é curto.
- Mais de um provedor de FIPE, com troca quando um falhar, e preços e listas guardados em cache.
- O Pulso não compara preços de lojas nem copia sites; apenas abre a busca.

**Segunda fase:** RF-188, RF-192, RF-197 e RF-269 a RF-276.

Épico: [PULSO-EPIC-023](../../../Hyperion/.github/cards/epics/PULSO-EPIC-023.md).

**Cálculo do custo mensal médio (RF-190):** `custo_mensal = média_gastos_recorrentes_dos_últimos_N_meses + depreciação_mensal_estimada`, onde a depreciação mensal deriva da variação do histórico FIPE (RF-187). Gastos anuais (IPVA, seguro, licenciamento) são diluídos em 12 meses para não distorcer o mês em que foram pagos.

**Integrações naturais:**
- **Transações:** abastecimentos e manutenções (RF-189/191) podem virar transações normais marcadas com o veículo → entram em relatórios e orçamento.
- **Calendário/Lembretes/Push:** vencimentos (RF-194) e manutenção por km (RF-193) usam o fluxo já existente de lembretes e Módulo 24.
- **Metas + Planejamento de Compra:** juntar para a entrada / trocar de carro (RF-196/197).
- **Insights:** alimenta frases como "seu carro consumiu 22% da sua renda este mês" ou "gasto com combustível +30% vs média".

---
## 💼 Módulo 26 — Trabalho

> **Objetivo:** Quanto o trabalho paga de verdade: salário, vales, férias, 13º, hora extra e proposta nova. Vale para CLT, estágio e quem trabalha por conta. Card: `PULSO-EPIC-029`.

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-851 | O sistema deve somar salário e vales e mostrar o valor por hora trabalhada | 🟡 Importante |
| - [ ] | RF-852 | O sistema deve mostrar o próximo pagamento, com a data em dia útil | 🟡 Importante |
| - [ ] | RF-853 | O usuário deve poder alternar entre CLT, estágio e PJ ou freela, sem perder dados | 🟡 Importante |
| - [ ] | RF-854 | O sistema deve estimar quanto o usuário recebe de férias, inclusive vendendo dias | 🟡 Importante |
| - [ ] | RF-855 | O sistema deve estimar as duas parcelas do 13º e perguntar para onde vai o dinheiro | 🟡 Importante |
| - [ ] | RF-856 | O sistema deve guardar o histórico do salário e comparar com a inflação | 🟢 Desejável |
| - [ ] | RF-857 | O usuário deve poder anotar hora extra, com o percentual e o destino (dinheiro ou banco de horas) | 🟡 Importante |
| - [ ] | RF-858 | O sistema deve mostrar quanto vale a hora do usuário, contando o tempo no caminho | 🟢 Desejável |
| - [ ] | RF-859 | O usuário deve poder comparar o trabalho atual com uma proposta, somando benefícios e transporte | 🟡 Importante |
| - [ ] | RF-860 | O sistema deve estimar o que o usuário recebe se sair ou for demitido e por quanto tempo isso dura | 🟡 Importante |
| - [ ] | RF-861 | Quem trabalha por conta deve poder registrar clientes e o que cada um tem a pagar | 🟡 Importante |
| - [ ] | RF-862 | O sistema deve sugerir quanto separar para imposto, com percentual informado pelo usuário | 🟡 Importante |
| - [ ] | RF-863 | O sistema deve sugerir um valor fixo mensal para o usuário se pagar, a partir da média | 🟢 Desejável |

---

## 🛒 Módulo 27 — Mercado

> **Objetivo:** A lista do mercado que sabe o último preço, quanto o vale ainda cobre e onde sai mais barato. Card: `PULSO-EPIC-030`.

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-864 | O usuário deve poder montar a lista do mercado com quantidade e último preço pago | 🟡 Importante |
| - [ ] | RF-865 | A lista deve mostrar quanto vai dar e quanto do Vale Alimentação ainda cobre | 🟡 Importante |
| - [ ] | RF-866 | Ao fechar a compra, o usuário deve confirmar o valor e o recurso, gerando a despesa | 🔴 Essencial |
| - [ ] | RF-867 | O sistema deve sugerir o que costuma acabar, pelo intervalo entre as compras | 🟢 Desejável |
| - [ ] | RF-868 | O sistema deve mostrar os itens que ficaram mais caros | 🟡 Importante |
| - [ ] | RF-869 | O sistema deve comparar o total da lista entre as lojas em que o usuário já comprou | 🟢 Desejável |
| - [ ] | RF-870 | O usuário deve poder guardar "o de sempre" e colocar tudo na lista de uma vez | 🟢 Desejável |
| - [ ] | RF-871 | O usuário deve poder montar o cardápio da semana e mandar os ingredientes para a lista | 🟢 Desejável |
| - [ ] | RF-872 | A lista deve poder ser compartilhada com a casa, em tempo real | 🟡 Importante |
| - [ ] | RF-873 | A lista deve funcionar sem internet no celular e sincronizar depois | 🟢 Desejável |

---

## 🗓️ Módulo 28 — Fechar o mês, E se? e Lixeira

> **Objetivo:** O que amarra o sistema: fechar o mês em cinco passos, brincar com o futuro sem mexer em nada, ver tudo que é seu e recuperar o que apagou. Card: `PULSO-EPIC-031`.

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-874 | O sistema deve guiar o fechamento do mês em passos: pendências, saldos, acertos, sobra e próximo mês | 🟡 Importante |
| - [ ] | RF-875 | O usuário deve poder parar o fechamento e continuar depois | 🟡 Importante |
| - [ ] | RF-876 | Ao fechar, o sistema deve mostrar um resumo do mês, com o que melhorou | 🟢 Desejável |
| - [ ] | RF-877 | O usuário deve poder simular mudanças de renda, moradia, emprego e gastos e ver o ano à frente | 🟡 Importante |
| - [ ] | RF-878 | A simulação não deve alterar nenhum dado financeiro | 🔴 Essencial |
| - [ ] | RF-879 | O usuário deve poder guardar ideias e comparar duas delas | 🟢 Desejável |
| - [ ] | RF-880 | O sistema deve mostrar o que o usuário tem e o que deve, com o total | 🟡 Importante |
| - [ ] | RF-881 | O usuário deve poder incluir bens com valor informado | 🟢 Desejável |
| - [ ] | RF-882 | O que o usuário apagar deve ficar 30 dias na lixeira antes de sumir | 🟡 Importante |
| - [ ] | RF-883 | O usuário deve poder trazer de volta um item, com os vínculos e o saldo de antes | 🟡 Importante |
| - [ ] | RF-884 | O usuário deve poder esvaziar a lixeira, com confirmação | 🟡 Importante |
| - [ ] | RF-885 | Itens na lixeira não devem contar em nenhum total | 🔴 Essencial |

---

## 🧁 Módulo 29 — Renda extra

> **Objetivo:** Para quem vende bolo, presta serviço, revende ou dá aula: quanto sobra de verdade, quem deve, quanto cobrar e se dá para viver disso. Card: `PULSO-EPIC-032`.

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-886 | O usuário deve poder escolher como trabalha (comida, serviço, revenda ou aula), e a tela se adapta | 🟡 Importante |
| - [ ] | RF-887 | O usuário deve poder cadastrar o que vende, com preço, custo e tempo | 🔴 Essencial |
| - [ ] | RF-888 | O usuário deve poder registrar uma venda paga ou fiado, com opção de desfazer | 🔴 Essencial |
| - [ ] | RF-889 | O sistema deve mostrar quanto sobrou de verdade e quanto rende a hora, comparada à do trabalho | 🟡 Importante |
| - [ ] | RF-890 | O usuário deve poder definir uma meta do mês e ver quantas vendas faltam | 🟡 Importante |
| - [ ] | RF-891 | O usuário deve poder cobrar com uma mensagem pronta e Pix copia e cola | 🟡 Importante |
| - [ ] | RF-892 | O usuário deve poder publicar um catálogo com nome, cor e os itens escolhidos | 🟢 Desejável |
| - [ ] | RF-893 | O usuário deve poder montar um combo e ver se o desconto ainda compensa | 🟢 Desejável |
| - [ ] | RF-894 | O modo feira deve registrar vendas em poucos toques, calcular o troco e funcionar sem internet | 🟡 Importante |
| - [ ] | RF-895 | O usuário deve poder anotar encomendas com data, sinal e quanto falta receber | 🟡 Importante |
| - [ ] | RF-896 | As encomendas devem poder aparecer no Calendário | 🟡 Importante |
| - [ ] | RF-897 | O sistema deve avaliar se um pedido com desconto vale a pena pelo valor da hora | 🟢 Desejável |
| - [ ] | RF-898 | O sistema deve mostrar os clientes, quem sumiu e quem costuma atrasar, só para o usuário | 🟢 Desejável |
| - [ ] | RF-899 | O usuário deve poder cadastrar clientes que pagam todo mês | 🟡 Importante |
| - [ ] | RF-900 | O usuário deve poder gerar uma proposta em PDF, com validade | 🟢 Desejável |
| - [ ] | RF-901 | O usuário deve poder informar as horas livres da semana e ver se cabe mais um pedido | 🟢 Desejável |
| - [ ] | RF-902 | O usuário deve poder montar a receita de um produto e calcular o custo por unidade | 🟡 Importante |
| - [ ] | RF-903 | O sistema deve sugerir o preço a partir de custo, tempo e folga | 🟡 Importante |
| - [ ] | RF-904 | O sistema deve mostrar quanto sobra em cada forma de receber, com taxas informadas pelo usuário | 🟡 Importante |
| - [ ] | RF-905 | O sistema deve calcular em quantas vendas um equipamento se paga | 🟢 Desejável |
| - [ ] | RF-906 | O usuário deve poder separar o caixa do negócio do próprio dinheiro e se pagar | 🟡 Importante |
| - [ ] | RF-907 | O sistema deve acompanhar o total vendido no ano contra o limite do MEI | 🟡 Importante |
| - [ ] | RF-908 | O usuário deve poder ligar o lembrete do boleto do MEI, com valor informado | 🟡 Importante |
| - [ ] | RF-909 | O sistema deve mostrar o que rende mais e menos por hora | 🟢 Desejável |
| - [ ] | RF-910 | O usuário deve poder controlar o estoque e mandar o que falta para a lista do Mercado | 🟢 Desejável |
| - [ ] | RF-911 | O sistema deve lembrar de datas boas para vender, com as vendas do ano anterior | 🟢 Desejável |
| - [ ] | RF-912 | O sistema deve comparar a renda extra com o pacote completo do trabalho | 🟢 Desejável |
| - [ ] | RF-913 | O usuário deve poder mandar uma parte do que sobrou da renda extra para uma meta ou investimento | 🟢 Desejável |

---

## 🌱 Módulo 30 — Investimentos

> **Objetivo:** O jardim: cada investimento é uma planta. Mostra quanto rendeu, quanto cai no bolso depois do imposto e ensina sem indicar onde investir. Card: `PULSO-EPIC-033`.

| Status | Código | Requisito | Prioridade |
|---|---|---|---|
| - [ ] | RF-914 | O sistema deve buscar Selic, CDI e inflação no Banco Central e guardar a última leitura | 🔴 Essencial |
| - [ ] | RF-915 | O sistema deve buscar os preços do Tesouro Direto e, se permitido, de ações e fundos | 🟡 Importante |
| - [ ] | RF-916 | Sem resposta da fonte, o sistema deve usar o último valor e avisar a data | 🔴 Essencial |
| - [ ] | RF-917 | O usuário deve poder cadastrar CDB, LCI e LCA, Tesouro, ação, fundo imobiliário e outros | 🔴 Essencial |
| - [ ] | RF-918 | O sistema deve mostrar quanto vale, quanto rendeu e quanto cai na conta depois do imposto | 🔴 Essencial |
| - [ ] | RF-919 | O usuário deve poder registrar aporte e retirada, que mexem no saldo sem contar como gasto | 🔴 Essencial |
| - [ ] | RF-920 | Metas e poupança devem aparecer no jardim, sem somar duas vezes | 🔴 Essencial |
| - [ ] | RF-921 | O usuário deve poder marcar um valor para regar todo mês, a confirmar | 🟡 Importante |
| - [ ] | RF-922 | O usuário deve poder importar as planilhas da B3, com prévia e sem duplicar | 🟡 Importante |
| - [ ] | RF-923 | O sistema deve comparar CDB com LCI ou LCA depois do imposto | 🟡 Importante |
| - [ ] | RF-924 | O sistema deve calcular quanto guardar por mês para chegar a um valor | 🟡 Importante |
| - [ ] | RF-925 | O sistema deve simular o futuro com aportes e juros, avisando que não é promessa | 🟡 Importante |
| - [ ] | RF-926 | O sistema deve mostrar como teria rendido o mesmo dinheiro em cada lugar | 🟢 Desejável |
| - [ ] | RF-927 | O usuário deve poder definir quanto quer em ações e ver o quanto falta | 🟢 Desejável |
| - [ ] | RF-928 | O sistema deve comparar quitar uma dívida com investir | 🟡 Importante |
| - [ ] | RF-929 | O sistema deve mostrar em reais quanto o banco cobra de taxa | 🟢 Desejável |
| - [ ] | RF-930 | O sistema deve listar vencimentos e rendimentos previstos e levá-los ao Calendário, se o usuário quiser | 🟡 Importante |
| - [ ] | RF-931 | O usuário deve poder decidir antes o que fazer quando um investimento vencer | 🟢 Desejável |
| - [ ] | RF-932 | O sistema deve mostrar quantos meses a reserva dura | 🟡 Importante |
| - [ ] | RF-933 | O sistema deve avisar quando o total em um banco passar do limite do fundo garantidor | 🟡 Importante |
| - [ ] | RF-934 | O sistema deve mostrar quais contas o rendimento já paga | 🟢 Desejável |
| - [ ] | RF-935 | O sistema deve ajudar o usuário a não vender no susto quando a bolsa cair | 🟢 Desejável |
| - [ ] | RF-936 | O usuário deve poder criar aviso de preço | 🟢 Desejável |
| - [ ] | RF-937 | O sistema deve mostrar aportes, retiradas e rendimento mês a mês | 🟡 Importante |
| - [ ] | RF-938 | O sistema deve somar dividendos e aluguéis recebidos no ano | 🟢 Desejável |
| - [ ] | RF-939 | O usuário deve poder gerar a foto do ano, com os valores escondidos se quiser | 🟢 Desejável |
| - [ ] | RF-940 | O usuário deve poder manter um jardim para outra pessoa, fora do próprio total | 🟢 Desejável |
| - [ ] | RF-941 | O sistema deve montar a lista de bens para o Imposto de Renda, avisando que é uma ajuda | 🟡 Importante |
| - [ ] | RF-942 | O sistema deve explicar os tipos de investimento em linguagem simples, sem recomendar | 🟡 Importante |
| - [ ] | RF-943 | O sistema deve comemorar marcos de valor guardado | 🟢 Desejável |

---

## ⚙️ Requisitos Não Funcionais

| Status | Código | Requisito | Categoria | Prioridade |
|---|---|---|---|---|
| - [ ] | RNF-001 | O sistema deve responder a qualquer requisição em no máximo 2 segundos em condições normais | Performance | 🔴 Essencial |
| - [x] | RNF-002 | O sistema deve armazenar senhas com hash bcrypt com salt rounds ≥ 12 | Segurança | 🔴 Essencial |
| - [x] | RNF-003 | Toda comunicação deve ser feita via HTTPS | Segurança | 🔴 Essencial |
| - [ ] | RNF-004 | O sistema deve implementar rate limiting para prevenir abuso de APIs (máx. 100 req/min por usuário) | Segurança | 🔴 Essencial |
| - [x] | RNF-005 | O sistema deve validar e sanitizar toda entrada de dados no backend para prevenir SQL Injection e XSS | Segurança | 🔴 Essencial |
| - [x] | RNF-006 | O front-end deve ser responsivo e funcional em telas de 360px até 1920px | Usabilidade | 🔴 Essencial |
| - [ ] | RNF-007 | O sistema deve suportar no mínimo 500 usuários simultâneos dentro do free tier | Escalabilidade | 🟡 Importante |
| - [ ] | RNF-008 | O banco de dados deve ter backup automático (recurso nativo do Neon) | Confiabilidade | 🔴 Essencial |
| - [ ] | RNF-009 | O sistema deve ter disponibilidade mínima de 95% mensal | Disponibilidade | 🟡 Importante |
| - [ ] | RNF-010 | O sistema deve seguir padrões de acessibilidade WCAG 2.1 nível A (contraste, navegação por teclado, aria-labels) | Acessibilidade | 🟡 Importante |
| - [x] | RNF-011 | O código deve seguir arquitetura em camadas com separação clara entre controllers, services e repositories | Manutenibilidade | 🔴 Essencial |
| - [x] | RNF-012 | O sistema deve utilizar variáveis de ambiente para todas as chaves e credenciais sensíveis | Segurança | 🔴 Essencial |
| - [x] | RNF-013 | Os tokens JWT devem expirar em 15 minutos com refresh token de 7 dias | Segurança | 🔴 Essencial |
| - [x] | RNF-014 | O sistema deve implementar CORS configurado apenas para origens permitidas | Segurança | 🔴 Essencial |
| - [x] | RNF-015 | O sistema deve manter cobertura mínima de 85% de testes unitários nas camadas de serviço, podendo ser superior | Qualidade | 🔴 Essencial |
| - [x] | RNF-016 | Todo valor monetário deve ser armazenado como decimal de precisão fixa (nunca float/double), para evitar erros de arredondamento em rateios, parcelas e câmbio | Confiabilidade | 🔴 Essencial |
| - [ ] | RNF-017 | Cada job agendado e evento assíncrono deve operar em fila dedicada no RabbitMQ (Topic Exchange + Dead-Letter Queue), com fallback automático (`publishOrRun`) para execução direta caso o broker fique indisponível | Mensageria | 🔴 Essencial |
| - [ ] | RNF-018 | A camada de mensageria deve operar em conexão TCP singleton compartilhada com `prefetch` controlado, retry com backoff exponencial e chave de idempotência para evitar duplicidade | Escalabilidade | 🔴 Essencial |
| - [ ] | RNF-019 | Notificações in-app e mensagens do chat de grupos devem ser entregues em tempo real via WebSocket autenticado por JWT (salas por usuário e por grupo), eliminando polling HTTP periódico | Tempo Real | 🔴 Essencial |
| - [x] | RNF-020 | Funcionalidades baseadas em LLM (Chatbot e Insights) devem operar sob roteador resiliente com rotação de chaves Gemini e fallback automático para provedor gratuito secundário (OpenRouter, modelos gratuitos) | Confiabilidade | 🔴 Essencial |
| - [ ] | RNF-021 | Os ambientes `DEV` (Lab de homologação) e `PROD` (`main`) devem ser estritamente isolados em Front (Vercel), API (Render), Banco (Neon branches) e Filas (CloudAMQP), seguindo o fluxo `dev → Sprint-X → card → Sprint-X → dev → main` | DevOps | 🔴 Essencial |

> **⚠️ Arquitetura free tier revisada (dez/2026):** Front hospedado na **Vercel** (`main` = Produção, `dev` = Lab), API Node persistente no **Render Free** (`pulso-api-prod` + `pulso-api-dev` hibernando quando ocioso para respeitar as 750h/mês), banco no **Neon** (branches `main` e `dev` isoladas) e filas no **CloudAMQP Little Lemur** (até 100 filas / 1M msgs/mês). RNF-001 (≤2s exceto cold start após hibernação), RNF-007 e RNF-009 permanecem condicionados aos limites de plano gratuito.
>
> **RNF-003:** Vercel provisiona TLS e força HTTPS automaticamente em todos os domínios (produção e preview); não há configuração própria a fazer.
>
> **RNF-016:** já cumprida desde o schema inicial — todo campo monetário no Prisma usa `Decimal @db.Decimal(12,2)` (nunca `Float`), inclusive em rateios/parcelas/câmbio.

---

## 📌 Notas de implementação (atualizado ago/2026)

| Item | Situação |
|------|----------|
| RF-018 | CRUD de categorias personalizadas com **ícone e cor** (padrão Lucide + paleta). UI em Transações → **Categorias** |
| RF-140 | Transferência unificada na própria tabela `Transacao` (`tipo = TRANSFERENCIA`, `recursoDestino`, `categoriaId` nulo); novo recurso `POUPANCA`. Excluída dos totais de receita/despesa (`montarResumo`) e dos marcadores do Calendário |
| RF-123 | Lógica em `fixedIncomeUtils.js`: marcador azul no grid + lista no painel do dia conforme `configuracoes_usuario` (valor/dia por tipo). VA/VR só CLT/Estagiário; VT conforme `modoUso`/`vtHabilitado`. **Coleta dos dados:** onboarding (RF-075/RF-151); sem tela de config manual por enquanto |
| RF-064 / RF-065 | **Removidos** — intervalo entre vendas de VT e contador regressivo de venda não fazem mais parte do escopo |
| RF-076 | Toggle claro/escuro na **landing** (`PublicHeader`) e na área autenticada (**`UserMenu`**); preferência em `ds-theme-preference` (legado `ds-theme`) |
| RF-103 / RF-104 | `modoUso` no cadastro/onboarding e na API de VT; sidebar já oculta VT conforme modo (`filterSidebarByUser`); tela de perfil/configurações ainda pendente |
| RF-139 | Quick-add entregue como botão "Lançamento rápido" no dashboard, reutilizando o parser em linguagem natural do chatbot (prévia + confirmação) |
| RF-141 | Sugestão de categoria via similaridade de texto (coeficiente de Dice sobre bigramas, hand-rolled/sem dependência) comparando a descrição digitada com o histórico do próprio usuário (mesmo tipo). Preenchimento automático discreto no formulário de transação (apenas ao criar), sem sobrescrever escolha manual |
| RF-155–158 / RF-160 | Importação entregue — `POST /importacoes/analisar` + `/confirmar`, parsers OFX/CSV/XLSX/PDF, preview no dashboard, dedupe, mapeamento manual de colunas |
| RF-159 | Import e sugestão do RF-141 usam as mesmas regras aprendidas com os ajustes do usuário |
| RF-174–179 (Casal/Família) | Reaproveita o motor de espaços compartilhados de Grupos (`tipo = FAMILIA`); específico: rateio recorrente e acerto de contas contínuo |
| RF-183, RF-201–204, RF-722–778 (App mobile) | React Native com Expo (development build para push e leitura de notificações); push no Android via Firebase (gratuito) |
| RF-185–197 (Veículos/FIPE) | Tabela FIPE via BrasilAPI/Parallelum (gratuita) com cache mensal; custo mensal médio (RF-190) = média histórica de gastos + depreciação mensal derivada do histórico FIPE (RF-187); despesas do veículo podem espelhar em Transações; vencimentos e manutenção por km reutilizam Calendário/Lembretes/Push |
| Cron / jobs agendados | **Migração planejada Vercel Cron (Hobby, 1×/dia) → GitHub Actions** (schedule grátis, múltiplas execuções/dia) chamando endpoints protegidos — resolve imprecisão de RF-047/111/132/166/183/194 |
| Cotações (RF-033) | Fonte gratuita (AwesomeAPI/Frankfurter) com cache de **5 minutos** por instância (memória); ver T5 para cache compartilhado futuro |
| OCR de cupons | **Descartado** — custo/complexidade sem retorno para o escopo gratuito |
| Open Banking | **Descartado** — custo de integração/certificação incompatível com projeto gratuito; substituído pelo módulo de Importação (OFX/CSV/PDF) |
| Páginas implementadas | `/` (landing), **`/dashboard`**, `/transactions`, `/transport-voucher`, `/budget`, `/calendar`, `/debts`, `/goals`, `/trips`, **`/groups`**, **`/groups/:id`**, **`/expense-split`**, **`/purchase-planning`**, **`/reports`, **`/achievements`**** |
| Relatórios (RF-067–072, RF-205–208) | `GET /api/reports/resumo`, `/categorias/:id` e `/transacoes` com filtro de período (mês, 3/6/12 meses, ano). Exportações geradas no navegador com libs carregadas sob demanda: PDF (`@react-pdf/renderer`), Excel (`exceljs` + gráficos nativos injetados no pacote) e CSV |
| Gamificação (RF-078–083, RF-105/106, RF-209–214) | `GET /api/gamification/resumo` (com `atividade`: dias ativos dos últimos 35 dias), `/historico`, `/conquistas`, `/desafios`, `/ranking` (`periodo` = `semana` ou `geral`), `/preferencias` (GET/PATCH) e `/quiz/hoje` (GET) + `/quiz/hoje/respostas` (POST). XP idempotente por evento (`EventoXp`), elo calculado do XP, avaliador de 76 conquistas com sincronização retroativa e job diário; quiz de 7 perguntas por semente `usuário:dia`; desafio por regras (sem IA). IA do quiz fica para a Fase 4 (provedor registrado e desligado) |
| Grupos (RF-088–102) | Lista, detalhe, gerenciar membros (incl. remover / alterar papel), editar grupo, metas múltiplas, RN-119, notificações GRUPO/META, chat paginado + polling (~3s), viagem pessoal→grupo, RF-095 (toggle *Por pretensão*/*Divisão igual*), **rate limit** em preview/entrar — acerto de contas completo em **`/expense-split`** (RF-115–120) — [Modulos/Grupos.md](../../02-Engenharia/Modulos/Grupos.md) |
| Metas (RF-026–031) | CRUD, aportes, pausar/concluir, vínculo viagem; `META_ATINGIDA` pessoal e grupo |
| Viagens (RF-033–043) | Moedas (cotações, conversor, histórico, favoritas), CRUD de viagens, despesas por categoria, total em BRL, observações, busca GeoNames, estimativas de passagem (avião/ônibus/trem) com ajuste sazonal; Duffel/Amadeus opcionais; capa em `destinoMeta.coverImageUrl` (resolvida no criar/editar) |
| Dívidas (RF-126–132) | CRUD em `/debts` com tabs Me devem / Eu devo / Quitadas; resumo consolidado; filtros (busca, valor, DateRangePicker); job `DIVIDA_COBRANCA` (vence hoje / em 2 dias); limpeza automática de quitadas após 180 dias |
| Notificações | Orçamento, lembretes, dívidas, transações (RECEITA/DESPESA), streak/conquista, insight MVP, grupos — sino paginado (20), retenção 30d lidas |
| Google Calendar | Sync Pulso → Google na criação/edição; **importação Google → Pulso** ao abrir o mês e após sync manual; marcar pago remove evento |
| Lembretes recorrentes | UI "Repetir todo mês" enviada ao backend; job diário gera instâncias mensais |
| Tags | CRUD em Transações → **Tags**; criação sob demanda na transação |
| Calendário + IA | Tela entregue; integração com IA (Gemini) na página do calendário **pendente** |
| Banco completo | Schema Prisma com 30+ entidades; API expõe auth, transações, VT, orçamento, lembretes, calendário, dívidas, **metas**, **viagens**, **moedas**, **dashboard**, **importações**, planejamento de compra e notificações |

### Implementações técnicas fora da lista de RF (dívida / melhorias futuras)

| Item | Situação |
|------|----------|
| Rate limiting global (RNF-004) | Auth + **preview/entrar de Grupos** (`grupoInviteCodeRateLimit`, 20/min por usuário) |
| Renda mensal unificada | `userFinanceUtils.obterRendaMensalPlanejada` — Orçamento + Planejamento de Compra |
| Pós-login | `DEFAULT_AUTHENTICATED_ROUTE` = **`/dashboard`** |
| Migrations | Incluem `viagens_meta_id_unique`, `viagem_grupo_grupo_id_unique`, `categoria_grupo_beneficio` — aplicar com `prisma migrate deploy` no ambiente |
| Tokens Google em repouso | ✅ AES-256-GCM implementado (`api/src/utils/googleTokenCrypto.js`) |
| Cron Vercel (Hobby) → GitHub Actions | Migração planejada; hoje jobs diários 1×/dia; orçamento local roda a cada 20 min |
| Cobertura de testes (RNF-015) | API: limiares Jest (~85%+ statements/lines em services/utils/jobs selecionados); Web: limiares Vitest (~65%+). Alguns services grandes excluídos do collectCoverage (`viagemService`, `grupoService`, …) |
| Tags CRUD completo | Entregue (jun/2026); merge de duplicatas opcional pós-MVP |

### Tags — posicionamento (jun/2026)

O fluxo atual (criar tag ao digitar na transação, reutilizar no catálogo, ícone/cor padrão) é **adequado para o MVP**. Edição/exclusão e merge de tags duplicadas podem entrar quando houver tela de configurações ou volume alto de tags por usuário.

---

## 🎨 Paleta de Cores — Vital Purple

### ☀️ Modo Claro

| Token | Hex | Uso |
|---|---|---|
| primary | `#7C3AED` | Cor principal, botões, links, destaques |
| primary-light | `#A78BFA` | Hover, estados secundários |
| primary-dark | `#5B21B6` | Texto sobre fundo claro, ênfase |
| background | `#FAFAFA` | Fundo geral da aplicação |
| surface | `#F4F4F5` | Fundo de cards e containers |
| text-primary | `#18181B` | Texto principal |
| text-secondary | `#71717A` | Texto secundário, labels |
| border | `#E4E4E7` | Bordas de cards, inputs, divisores |
| success | `#10B981` | Receitas, metas concluídas, positivo |
| danger | `#EF4444` | Despesas, alertas críticos, erros |
| warning | `#F59E0B` | Alertas, streaks, atenção |
| info | `#3B82F6` | Informações, dicas, links secundários |

### 🌙 Modo Escuro

| Token | Hex | Uso |
|---|---|---|
| primary | `#A78BFA` | Cor principal luminosa |
| primary-light | `#C4B5FD` | Hover, estados secundários |
| primary-dark | `#7C3AED` | Base, ênfase |
| background | `#09090B` | Fundo geral |
| surface | `#18181B` | Fundo de cards |
| text-primary | `#FAFAFA` | Texto principal |
| text-secondary | `#A1A1AA` | Texto secundário |
| border | `#27272A` | Bordas |
| success | `#34D399` | Receitas, positivo |
| danger | `#F87171` | Despesas, erros |
| warning | `#FBBF24` | Alertas, streaks |
| info | `#60A5FA` | Informações |

### 📊 Cores para Gráficos

| Ordem | Nome | Light | Dark |
|---|---|---|---|
| 1 | Roxo | `#7C3AED` | `#A78BFA` |
| 2 | Ciano | `#06B6D4` | `#22D3EE` |
| 3 | Rosa | `#EC4899` | `#F472B6` |
| 4 | Âmbar | `#F59E0B` | `#FBBF24` |
| 5 | Verde | `#10B981` | `#34D399` |
| 6 | Azul | `#3B82F6` | `#60A5FA` |
| 7 | Laranja | `#F97316` | `#FB923C` |
| 8 | Teal | `#14B8A6` | `#2DD4BF` |

### 💳 Cores dos Cards de Recurso

| Card | BG Light | Border Light | Ícone Light | BG Dark | Border Dark | Ícone Dark |
|---|---|---|---|---|---|---|
| 💵 Salário | `#F5F3FF` | `#DDD6FE` | `#7C3AED` | `#1E1B4B` | `#3730A3` | `#A78BFA` |
| 🍎 VA | `#ECFDF5` | `#A7F3D0` | `#059669` | `#022C22` | `#065F46` | `#34D399` |
| 🍽️ VR | `#FFF7ED` | `#FED7AA` | `#EA580C` | `#431407` | `#9A3412` | `#FB923C` |
| 🚌 VT | `#EFF6FF` | `#BFDBFE` | `#2563EB` | `#172554` | `#1E40AF` | `#60A5FA` |

### 💚 Score de Saúde Financeira

| Faixa | Label | Cor Light | Cor Dark |
|---|---|---|---|
| 0-30 | Crítico | `#EF4444` | `#F87171` |
| 31-50 | Alerta | `#F59E0B` | `#FBBF24` |
| 51-70 | Regular | `#3B82F6` | `#60A5FA` |
| 71-90 | Bom | `#10B981` | `#34D399` |
| 91-100 | Excelente | `#7C3AED` | `#A78BFA` |

---

## 📊 Distribuição por Prioridade

Contagem dos **930 requisitos funcionais** ativos (RF-001 a RF-943, incluindo RF-058b e excluindo RF-064/RF-065/RF-144/RF-181/RF-182/RF-227 e RF-169–173, RF-348, RF-469 e RF-763 removidos).

| Prioridade | Quantidade | Percentual |
|---|---|---|
| 🔴 Essencial | 196 | 21% |
| 🟡 Importante | 497 | 53% |
| 🟢 Desejável | 237 | 25% |
| **Total** | **930** | **100%** |

---

## 🔮 Roadmap Futuro

- [ ] 🌐 Multi-idioma (i18n) — PT-BR, EN, ES
- [ ] 📊 Dashboard customizável (drag and drop de widgets)
- [ ] 🏦 Simulador de Financiamentos — SAC vs Price, comparar propostas, simular antecipação/quitação
- [ ] 📱 **App mobile** — promovido ao **Módulo 24** (React Native com Expo)

> **Itens promovidos (dez/2026):** Patrimônio → **Módulo 28**. Investimentos → **Módulo 30**. Gestão de Assinaturas → aba Assinaturas de Cartões (**Módulo 21**).
>
> **Itens promovidos a módulo formal (jul/2026):** PWA e Notificações Push → **Módulo 24**. Tabela FIPE / gestão de veículos → **Módulo 25** (Veículos & FIPE).
>
> **Itens descartados (jul/2026):** Open Banking (custo), OCR de cupons (custo/complexidade), bot WhatsApp (exige número próprio + Evolution). Import de extrato e bots migraram para módulos formais (20 e 22).
