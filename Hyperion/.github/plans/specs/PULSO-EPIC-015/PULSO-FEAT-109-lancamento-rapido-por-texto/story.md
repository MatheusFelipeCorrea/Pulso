# Lançamento rápido por texto com prévia e confirmação

## Discovery
Épico: `PULSO-EPIC-015` (Chatbot Financeiro) · Card: `PULSO-FEAT-109` · Tasks: `PULSO-TASK-271` (prévia, parser local e confirmação), `PULSO-TASK-272` (card de prévia e botão no Dashboard). Decisão do PO: **nada é gravado sem o clique em Confirmar**. Diferenças do card: o tipo da resposta é `lancamentos` (com `previas[]`); recurso incompatível com a categoria não dá `400` — a prévia volta para Dinheiro com aviso; o "Lançamento rápido" do Dashboard abre uma janela própria (não o assistente flutuante).

## User Story
Como usuário do Pulso,
quero escrever "gastei 45 no almoço no VR" e ver o lançamento pronto para confirmar,
para registrar gastos em segundos.

## Acceptance Criteria (high-level)
- [x] Frase de gasto ou receita vira prévia (tipo, valor, descrição, categoria, recurso e data) montada pelo servidor; nada é gravado
- [x] Parser local entende "gastei/paguei/recebi", valor com R$, vírgula e milhar, "hoje/ontem/anteontem/dia 10" e VA/VR/VT por extenso
- [x] Categoria: a indicada, se existir entre as do usuário; senão a sugestão por histórico (RF-141); senão "Outros"
- [x] Recurso incompatível com a categoria volta para Dinheiro com aviso; data futura ou muito antiga vira hoje
- [x] Sem valor → o chat pergunta (sem prévia)
- [x] `POST /api/chatbot/lancamentos` recebe só ids (`conversaId`, `mensagemId`, `previaIds?`) e cria a transação pelo `transactionService.criarTransacao`
- [x] Descartar marca a prévia como descartada sem gravar
- [x] Dashboard: botão "Lançamento rápido" abre a janela com exemplos de frases e avisa o Dashboard para recarregar ao confirmar

## Out of Scope
- Vários lançamentos, desfazer e ações extras (`PULSO-FEAT-113`)
- Lançamento por foto do cupom (`PULSO-FEAT-115`)
- Editar a prévia antes de confirmar

## Decisões técnicas
- A prévia fica nos `metadados` da mensagem do assistente; o `categoriaId` nunca sai para o cliente (mapper).
- O texto da prévia é escrito pelo servidor ("Entendi: Despesa de R$ 45,00 (Almoço). Confira e confirme para registrar."), não pela IA.
- A confirmação em paralelo da mesma mensagem é travada (`409`); falha num item não impede os outros e volta em `falhas[]`.
- O lançamento rápido do Dashboard usa uma conversa fixa "Lançamentos rápidos" para não encher o histórico.
