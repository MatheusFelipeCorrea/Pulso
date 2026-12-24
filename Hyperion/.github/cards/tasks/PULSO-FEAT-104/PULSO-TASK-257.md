---
card_id: "PULSO-TASK-257"
title: "Catálogo das 76 conquistas (critério, raridade e XP)"
status: "Done"
type: "Task"
priority: "High"
sprint: "Sprint-9"
story_points: null
reporter: null
parent: "PULSO-FEAT-104"
due_date: null
board_sync_at: null
categories:
  - "Backend"
  - "Regra de Negócio"
  - "Banco de Dados"
---

# [TASK] Catálogo das 76 conquistas (critério, raridade e XP)

> **Contexto:** Sprint-9 · Feature PULSO-FEAT-104. O catálogo sai do `gamificationService.js` (3 itens) para um arquivo próprio com as 76 conquistas abaixo, gravadas por upsert.

## 🛠️ Implementação

### `api/src/services/gamification/achievementsCatalog.js` (NOVO — CRIAR)
- Array com as 76 conquistas: `codigo`, `nome`, `descricao`, `categoria`, `raridade`, `icone`, `criterio` (`{ tipo, ...params }`), `recompensaXp`, `ordem`
- `garantirCatalogoConquistas` (EXISTENTE) passa a ler daqui; o array antigo fica comentado

**XP por raridade:** Comum 10 · Rara 25 · Épica 50 · Lendária 100 (exceto onde indicado). "Mês" sempre em America/Sao_Paulo; critérios mensais são avaliados no fechamento do mês (job diário do dia 1).

### 1. Primeiros passos (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `PRIMEIRA_TRANSACAO` | Primeiro passo | Registrar a 1ª transação | Comum | `Receipt` |
| `PRIMEIRA_RECEITA` | Dinheiro entrando | Registrar a 1ª receita | Comum | `BanknoteArrowUp` |
| `PRIMEIRA_CATEGORIA` | Do meu jeito | Criar a 1ª categoria personalizada | Comum | `Tags` |
| `PRIMEIRO_ORCAMENTO` | Planejador | Criar o 1º orçamento | Comum | `PiggyBank` |
| `PRIMEIRA_META` | Sonhador | Criar a 1ª meta | Comum | `Target` |
| `PRIMEIRA_IMPORTACAO` | Sem digitar | Importar o 1º extrato | Comum | `FileUp` |
| `PERFIL_COMPLETO` | Cartão de visitas | Ter foto de perfil e modo de uso definidos | Comum | `UserRoundCheck` |
| `PRIMEIRO_QUIZ` | Curioso | Concluir o 1º quiz | Comum | `Lightbulb` |

### 2. Constância (10)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `STREAK_3` | Esquentando | Streak de 3 dias | Comum | `Flame` |
| `STREAK_7` | 7 dias seguidos | Streak de 7 dias | Rara | `Flame` |
| `STREAK_14` | Duas semanas firmes | Streak de 14 dias | Rara | `Flame` |
| `STREAK_30` | 30 dias seguidos | Streak de 30 dias | Épica | `Flame` |
| `STREAK_60` | Hábito formado | Streak de 60 dias | Épica | `Flame` |
| `STREAK_90` | 90 dias seguidos | Streak de 90 dias | Épica (+75) | `Flame` |
| `STREAK_180` | Meio ano de foco | Streak de 180 dias | Lendária | `Flame` |
| `STREAK_365` | Um ano inteiro | Streak de 365 dias | Lendária (+200) | `Crown` |
| `DIAS_ATIVOS_100` | Centenário | 100 dias ativos no total (não precisam ser seguidos) | Rara | `CalendarCheck` |
| `RECOMECO` | Recomeço | Voltar a um streak de 7 dias depois de perder um streak de 7 ou mais | Rara | `RotateCcw` |

### 3. Registro (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `TRANSACOES_10` | Pegando o jeito | 10 transações registradas | Comum | `ListPlus` |
| `TRANSACOES_100` | Centena | 100 transações | Rara | `ListChecks` |
| `TRANSACOES_500` | Contador | 500 transações | Épica | `Calculator` |
| `TRANSACOES_1000` | Arquivista | 1.000 transações | Lendária | `Archive` |
| `MES_SEM_FUROS` | Mês sem furos | Ficar ativo em todos os dias de um mês | Épica | `CalendarDays` |
| `ETIQUETADOR` | Etiquetador | 20 transações com tag | Comum | `Tag` |
| `CARTEIRA_COMPLETA` | Carteira completa | Usar Dinheiro, VA, VR e VT no mesmo mês | Rara | `WalletCards` |
| `PILOTO_AUTOMATICO` | Piloto automático | Ter 3 transações recorrentes | Comum | `Repeat` |

### 4. Orçamento (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `DENTRO_DO_PLANO` | Dentro do plano | Fechar um mês sem estourar nenhum orçamento (com pelo menos 1) | Rara | `ShieldCheck` |
| `DISCIPLINA` | Disciplina | 3 meses seguidos sem estourar orçamento | Épica | `ShieldCheck` |
| `MESTRE_DO_ORCAMENTO` | Mestre do orçamento | 6 meses seguidos sem estourar orçamento | Lendária | `Shield` |
| `TUDO_SOB_CONTROLE` | Tudo sob controle | Orçamento em 5 categorias no mesmo mês | Comum | `LayoutGrid` |
| `SOBROU` | Sobrou! | Fechar um mês usando no máximo 80% do orçamento total | Rara | `Sparkles` |
| `FREIO_DE_MAO` | Freio de mão | Receber alerta de 80% numa categoria e fechar o mês abaixo de 100% nela | Rara | `Hand` |
| `CORTE_CERTEIRO` | Corte certeiro | Gastar 20% menos numa categoria do que no mês anterior (base ≥ R$ 100) | Rara | `Scissors` |
| `COMPRA_CONSCIENTE` | Compra consciente | Marcar o 1º item do Planejamento de Compra como comprado | Comum | `ShoppingBag` |

### 5. Metas (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `META_CONCLUIDA` | Primeira meta concluída | Concluir 1 meta | Rara | `Trophy` |
| `ESTRATEGISTA` | Estrategista | Concluir 3 metas | Épica | `Trophy` |
| `REALIZADOR` | Realizador | Concluir 10 metas | Lendária | `Award` |
| `FORMIGUINHA` | Formiguinha | 10 aportes em metas | Comum | `Coins` |
| `CONSTANTE` | Constante | Aportar em metas 6 meses seguidos | Épica | `TrendingUp` |
| `ADIANTADO` | Adiantado | Concluir uma meta antes do prazo | Rara | `Timer` |
| `VISAO_DE_FUTURO` | Visão de futuro | Criar meta com prazo de 12 meses ou mais | Comum | `Telescope` |
| `SONHO_GRANDE` | Sonho grande | Concluir uma meta de R$ 10.000 ou mais | Lendária | `Gem` |

### 6. Dívidas (6)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `ENCARANDO_DE_FRENTE` | Encarando de frente | Registrar a 1ª dívida | Comum | `FileText` |
| `PESO_A_MENOS` | Peso a menos | Quitar 1 dívida "eu devo" | Rara | `Feather` |
| `ZEROU_AS_DIVIDAS` | Zerou as dívidas | Quitar todas as dívidas "eu devo" (tendo tido ao menos 1) | Épica | `BadgeCheck` |
| `PONTUAL` | Pontual | Quitar 3 dívidas "eu devo" até o prazo de devolução | Rara | `AlarmClockCheck` |
| `ACERTO_DE_CONTAS` | Acerto de contas | Receber 1 dívida "me devem" | Comum | `HandCoins` |
| `LIVRE` | Livre | 6 meses seguidos sem dívida "eu devo" em aberto (depois de ter tido uma) | Lendária | `Bird` |

### 7. Economia (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `MES_POSITIVO` | Primeiro mês positivo | Fechar um mês com receitas > despesas | Rara | `CircleDollarSign` |
| `TENDENCIA_DE_ALTA` | Tendência de alta | 3 meses seguidos positivos | Épica | `TrendingUp` |
| `ANO_NO_AZUL` | Ano no azul | 12 meses seguidos positivos | Lendária (+200) | `Sun` |
| `POUPADOR` | Poupador | Guardar 10% da receita num mês | Rara | `PiggyBank` |
| `POUPADOR_NATO` | Poupador nato | Guardar 30% da receita num mês | Épica | `PiggyBank` |
| `COLCHAO` | Colchão | Saldo em Poupança ≥ 1 mês da despesa média (últimos 3 meses) | Épica | `BedDouble` |
| `RESERVA_DE_EMERGENCIA` | Reserva de emergência | Saldo em Poupança ≥ 6 meses da despesa média | Lendária | `LifeBuoy` |
| `MAIS_LEVE` | Mais leve | Fechar um mês gastando menos que no mês anterior | Comum | `TrendingDown` |

### 8. Conhecimento (8)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `ESTUDIOSO` | Estudioso | Concluir 7 quizzes | Comum | `BookOpen` |
| `ALUNO_DEDICADO` | Aluno dedicado | Concluir 30 quizzes | Rara | `GraduationCap` |
| `PROFESSOR` | Professor | Concluir 100 quizzes | Épica | `School` |
| `GABARITOU` | Gabaritou | Acertar as 7 perguntas de um quiz | Rara | `CircleCheckBig` |
| `GENIO_DAS_FINANCAS` | Gênio das finanças | 10 quizzes com 7 acertos | Lendária | `Brain` |
| `MARATONA` | Maratona | Concluir o quiz 7 dias seguidos | Rara | `Zap` |
| `CEM_ACERTOS` | Cem acertos | 100 respostas certas no total | Rara | `Target` |
| `ENCICLOPEDIA` | Enciclopédia | Acertar ao menos 1 pergunta de cada tema do banco | Épica | `Library` |

### 9. Desafios (5)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `DESAFIANTE` | Desafiante | Concluir 1 desafio mensal | Rara | `Swords` |
| `COMPETIDOR` | Competidor | Concluir 3 desafios | Épica | `Medal` |
| `IMPARAVEL` | Imparável | Concluir desafios 3 meses seguidos | Épica | `Rocket` |
| `CAMPEAO_DO_ANO` | Campeão do ano | Concluir 12 desafios | Lendária | `Crown` |
| `SEM_MEDO` | Sem medo | Concluir um desafio difícil | Épica | `Mountain` |

### 10. Viagens e grupos (5)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `PRIMEIRA_VIAGEM` | Primeira viagem planejada | Criar a 1ª viagem | Comum | `Plane` |
| `VIAJANTE_CONSCIENTE` | Viajante consciente | Concluir a meta vinculada a uma viagem | Rara | `Luggage` |
| `CIDADAO_DO_MUNDO` | Cidadão do mundo | Criar viagem em moeda diferente de BRL | Rara | `Globe` |
| `EM_EQUIPE` | Em equipe | Criar ou entrar em 1 grupo | Comum | `Users` |
| `CONTA_DIVIDIDA` | Conta dividida | Criar a 1ª divisão de despesas | Comum | `Split` |

### 11. Elos (2)

| Código | Nome | Critério | Raridade | Ícone |
|--------|------|----------|----------|-------|
| `BRILHO_DOURADO` | Brilho dourado | Alcançar o elo Ouro | Épica | `Star` |
| `LENDA` | Lenda | Alcançar o elo Lendário | Lendária (+200) | `Sparkles` |

**Total:** 8 + 10 + 8 + 8 + 8 + 6 + 8 + 8 + 5 + 5 + 2 = **76**

## ✅ Critérios de Aceite

- Teste garante 76 itens, códigos únicos, raridade/categoria válidas e XP conforme a raridade
- Ícones existem no `lucide-react` instalado (teste no web)
- `PRIMEIRA_TRANSACAO`, `STREAK_7` e `PRIMEIRA_META` mantêm o código (quem já desbloqueou não perde)

## 📋 Resumo

### ✅ Concluído
- `achievementsCatalog.js` com as 76 conquistas (critério, raridade, categoria e XP) e testes de consistência

### ⏳ Pendente
- Nada
