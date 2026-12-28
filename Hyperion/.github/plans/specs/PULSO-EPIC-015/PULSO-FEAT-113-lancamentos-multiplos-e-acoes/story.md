# Lançamentos múltiplos, desfazer e ações pelo chat

## Discovery
Épico: `PULSO-EPIC-015` (Chatbot Financeiro) · Card: `PULSO-FEAT-113` · Tasks: `PULSO-TASK-276` (API: lote, desfazer, aporte, lembrete e dívida), `PULSO-TASK-277` (UI: prévias em lote, desfazer e cards de ação). Diferenças do card: desfazer é só pelo botão "Desfazer lançamento" (escrever "desfaz o último" não dispara nada); na tela o botão confirma todas as pendentes ("Confirmar N lançamentos") — a confirmação individual existe só na API (`previaIds`).

## User Story
Como usuário do Pulso,
quero lançar vários gastos de uma vez, desfazer um lançamento errado e registrar aportes e lembretes pelo chat,
para resolver o dia a dia em uma conversa só.

## Acceptance Criteria (high-level)
- [x] Vários lançamentos numa frase (separados por "e", vírgula ou ponto e vírgula) viram uma prévia por transação, até 5; os excedentes são avisados
- [x] `POST /api/chatbot/lancamentos` confirma todas as pendentes ou só as de `previaIds`; falha num item não impede os outros
- [x] `POST /api/chatbot/lancamentos/desfazer` exclui as transações do último lote do chat, em até 24 h, pelo mesmo serviço da tela de Transações
- [x] Aporte em meta: prévia só com meta ativa única pelo nome; nome ambíguo ou inexistente vira pergunta; valor acima do que falta é recusado
- [x] Lembrete: prévia com título, data e valor opcional; criado só ao confirmar
- [x] Dívida: resumo das dívidas em aberto do próprio usuário (por direção ou pessoa), sem confirmação
- [x] `POST /api/chatbot/acoes/confirmar` e `/acoes/descartar` tratam a ação pendente guardada na mensagem
- [x] Meta, categoria e recurso resolvidos no servidor pelo nome; ids vindos da mensagem ou da IA não são usados

## Out of Scope
- Editar ou apagar transações que não nasceram no chat
- Desfazer aporte ou lembrete
- Desfazer por comando de texto

## Decisões técnicas
- O lote confirmado fica nos `metadados` da mensagem (`transacaoIds`, `confirmadoEm`, `desfeito`); o cliente vê só `confirmadoEm`, `expiraEm` e `desfeito`.
- O servidor só desfaz o lote mais recente do usuário; a tela mostra o botão só nessa mensagem e enquanto `expiraEm` não passou.
- Transação já excluída por outra tela (`404`) é ignorada ao desfazer; outro erro sobe.
- Confirmação em paralelo da mesma mensagem é travada (`409`) e a trava é liberada mesmo após falha.
