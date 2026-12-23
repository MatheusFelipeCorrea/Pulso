# Spec BDD — Frontend — calendário e lembretes

## Feature: Página `/calendar` com grade mensal, painel do dia e lembretes

### Scenario 1: Abrir o calendário no mês atual
Given um usuário autenticado
When acessa `/calendar`
Then a página chama `GET /calendario/mes?mes=<mês atual>` e `GET /calendario/dia?data=<hoje>`
And exibe "Calendário Financeiro", o banner do Google, o `CalendarInsightCard`, a grade com marcadores, o painel do dia e "Próximos vencimentos"
And ao navegar de mês, o dia selecionado passa a ser hoje (se no mês) ou o dia 1; requisições anteriores são canceladas (`AbortController`)
And com `?data=2026-06-21` (vindo de notificação `LEMBRETE_VENCIMENTO`) abre direto no mês e dia indicados
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/calendarService.test.js` › "obtem visoes e status do calendario"; `Codigo/Pulso/web/tests/unit/utils/notificationRoutes.test.js` › "inclui data no lembrete de vencimento quando formato for válido" (⚠️ Lacuna: `CalendarPage` e componentes da grade sem teste)

### Scenario 2: Criar lembrete pelo modal
Given o modal "Novo Lembrete" aberto com padrões (hora "10:00", "1 dia antes", categoria "Fatura do cartão", data = dia selecionado, sync ligado se o Google estiver conectado)
When o usuário preenche o título e clica em "Criar Lembrete"
Then o web envia `POST /lembretes` com `dataVencimento` em ISO, `valor` nulo quando 0 e `diaRecorrencia` só se "Repetir todo mês" estiver marcado
And mostra o toast "Lembrete criado!" (ou "Lembrete criado e sincronizado com o Google Agenda!" se o sync foi pedido e a API devolveu `sincronizado: true`), fecha o modal e recarrega mês e dia
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/reminderService.test.js` › "cria, atualiza, exclui e marca lembrete como pago"; `Codigo/Pulso/web/tests/unit/utils/reminderUtils.test.js` › "confirma sincronização só quando a API devolve sincronizado: true", "mantém a mensagem simples quando o sync não foi pedido" (⚠️ Lacuna: `ReminderFormModal` sem teste)

### Scenario 2b: Sync com o Google falhou ao salvar (BUG-11)
Given o usuário pediu sincronização com o Google ao criar ou editar um lembrete
When a API salva o lembrete mas devolve `sincronizado: false`
Then o web mostra um toast de aviso "Lembrete criado, mas não foi sincronizado com o Google Agenda. Verifique a conexão e tente novamente." (na edição, "Lembrete atualizado, mas não foi sincronizado com o Google Agenda. …")
And não exibe a mensagem de sucesso da sincronização
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/reminderUtils.test.js` › "avisa quando o sync falhou na criação", "avisa quando o sync falhou na edição", "confirma a edição quando sincronizou ou quando o sync não foi pedido"

### Scenario 3: Validação e toggle de sync no formulário
Given o modal de lembrete aberto
When o título está vazio
Then o botão de envio fica desabilitado e, ao submeter, o campo mostra erro de obrigatório
And sem Google conectado o toggle fica desabilitado com o texto "Conecte o Google Agenda acima para sincronizar este lembrete." e o payload vai com `sincronizarGoogle: false`
And o seletor de categoria lista 11 grupos não selecionáveis com as 52 categorias
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 4: Marcar como pago/feito e excluir
Given um lembrete não pago no painel do dia ou em "Próximos vencimentos"
When clica em "Marcar pago" (lembrete com valor > 0) ou "Marcar feito" (sem valor)
Then o web chama `POST /lembretes/:id/pagar` e mostra "Marcado como pago!" / "Marcado como feito!"
When clica em excluir
Then abre `ConfirmModal` com "O lembrete "<título>" será excluído permanentemente." e, ao confirmar, chama `DELETE /lembretes/:id` e mostra "Lembrete excluído"
- **Evidência:** `Codigo/Pulso/web/tests/unit/utils/reminderUtils.test.js` › "identifica lembretes com valor monetário válido", "retorna labels corretos para marcar lembretes"; `Codigo/Pulso/web/tests/unit/utils/confirmDeleteMessages.test.js` › "gera mensagens específicas com nome interpolado"; `Codigo/Pulso/web/tests/unit/services/reminderService.test.js` › "cria, atualiza, exclui e marca lembrete como pago"

### Scenario 5: Conectar o Google e retorno do OAuth
Given o banner mostra "Google Agenda: Não conectado"
When clica em "Conectar"
Then o web busca `GET /calendario/google/url` e redireciona o navegador para a URL do Google
When volta para `/calendar?google=connected`
Then confirma o status e mostra "Google Agenda conectado com sucesso!"; se houver pendências, abre o modal "Sincronizar lembretes anteriores?"
And remove `google` da URL; se o status não confirmar, mostra "Não foi possível confirmar a conexão com o Google Agenda."
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/calendarService.test.js` › "obtem visoes e status do calendario" (⚠️ Lacuna: `GoogleCalendarBanner` e tratamento do query param sem teste)

### Scenario 6: Resync em lote e desconexão
Given o Google conectado com lembretes pendentes
When o usuário escolhe "Futuros não sincronizados" ou "Todos os não sincronizados" e confirma
Then o web envia `POST /calendario/google/sync` com o escopo e mostra "N lembrete(s) sincronizado(s) no calendário Pulso!" (com "(X com falha)" se houver erros), "Nenhum lembrete encontrado para sincronizar." ou o aviso de nenhum sincronizado
When clica em "Desconectar"
Then chama `POST /calendario/google/desconectar` e mostra "Google Agenda desconectado." (ou "Não foi possível desconectar o Google Agenda." em erro)
- **Evidência:** `Codigo/Pulso/web/tests/unit/services/calendarService.test.js` › "desconecta e sincroniza Google" (⚠️ Lacuna: `GoogleResyncModal` sem teste)

### Scenario 7: Erros da API na tela
Given a API responde com erro
When falha ao carregar o mês, o dia, salvar, excluir ou marcar pago
Then a tela mostra `response.data.message` ou o texto padrão ("Erro ao carregar calendário", "Erro ao carregar detalhes do dia", "Erro ao salvar lembrete", "Erro ao excluir lembrete", "Erro ao marcar como pago"/"Erro ao marcar como feito")
And requisições canceladas (`ERR_CANCELED`) não geram toast
- **Evidência:** ⚠️ Lacuna: sem teste automatizado

### Scenario 8: Acesso restrito a usuário autenticado (segurança)
Given um visitante sem sessão
When tenta abrir `/calendar`
Then a rota, declarada dentro de `<ProtectedRoute />` no `App.jsx`, não renderiza a página, e as chamadas à API responderiam `401`
- **Evidência:** ⚠️ Lacuna: sem teste específico para `/calendar` (guarda de rota coberta pela feature de proteção de rotas)
