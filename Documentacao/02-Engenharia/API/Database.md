# 🗄️ Pulso — Dicionário de Dados

Documento de referência das entidades do banco de dados do **Pulso**.

> **Fonte de verdade:** `Codigo/Pulso/api/prisma/schema.prisma`  
> **Última revisão:** ago/2026 — alinhado ao schema Prisma 5.x (PostgreSQL / Neon)

---

## 📊 Estado do schema vs API

| Camada | Situação |
|--------|----------|
| **Prisma** | 36 modelos no schema · 33 documentados abaixo — faltam `Divida`, `PagamentoDivida`, `ObservacaoViagem` |
| **API em uso** | Auth, transações, categorias, tags, VT, orçamento, notificações, lembretes, calendário, **dividas**, **metas**, **viagens**, **moedas**, **planejamento de compra**, **grupos**, **divisão de despesas** |
| **Implementado na API** | Auth, transações, VT, orçamento, lembretes, calendário, dívidas, metas, viagens, moedas, planejamento de compra, **grupos**, **divisão de despesas** |
| **Pendente na API** | IA (chat/insights), gamificação completa, relatórios; grupos: chat em tempo real |

Tabelas físicas usam **snake_case** via `@@map` (ex.: `usuarios`, `transacoes`, `configuracoes_usuario`).

---

## 📑 Sumário

- [👤 Usuario](#-usuario)
- [⚙️ ConfiguracaoUsuario](#️-configuracaousuario)
- [🔑 TokenRenovacao](#-tokenrenovacao)
- [🏷️ Categoria](#️-categoria)
- [💳 Transacao](#-transacao)
- [🏷️ Tag](#️-tag)
- [🔗 TransacaoTag](#-transacaotag)
- [🎯 Meta](#-meta)
- [💰 AporteMeta](#-aportemeta)
- [✈️ Viagem](#️-viagem)
- [🧳 DespesaViagem](#-despesaviagem)
- [💱 MoedaFavorita](#-moedafavorita)
- [📅 Lembrete](#-lembrete)
- [🛒 ItemPlanejamentoCompra](#-itemplanejamentocompra)
- [🚌 VendaVt](#-vendavt)
- [🎫 UsoVt](#-usovt)
- [🔥 Sequencia](#-sequencia)
- [🏆 Conquista](#-conquista)
- [🎖️ ConquistaUsuario](#️-conquistausuario)
- [🎲 DesafioMensal](#-desafiomensal)
- [💬 MensagemChat](#-mensagemchat)
- [📊 HistoricoScore](#-historicoscore)
- [👥 Grupo](#-grupo)
- [👤 MembroGrupo](#-membrogrupo)
- [✈️ ViagemGrupo](#️-viagemgrupo)
- [🧳 DespesaViagemGrupo](#-despesaviagemgrupo)
- [🎯 MetaGrupo](#-metagrupo)
- [💵 AporteMetaGrupo](#-aportemetagrupo)
- [💬 MensagemChatGrupo](#-mensagemchatgrupo)
- [💸 Divisao](#-divisao)
- [🙋 DivisaoParticipante](#-divisaoparticipante)
- [📊 Orcamento](#-orcamento)
- [🔔 Notificacao](#-notificacao)
- [📊 Resumo Geral](#-resumo-geral)
- [🎨 Enums Disponíveis](#-enums-disponíveis)
- [🔗 Relações Importantes](#-relações-importantes)

---

## 👤 Usuario

Dados principais da conta do usuário. Tabela: `usuarios`

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String (cuid) | ✅ | Identificador único |
| `nome` | VarChar(120) | ✅ | Nome completo |
| `email` | VarChar(180) | ✅ | Email único |
| `senhaHash` | String | ❌ | Senha hasheada (bcrypt). Nulo se Google |
| `urlAvatar` | String | ❌ | URL da foto de perfil |
| `provedorAuth` | Enum | ✅ | `EMAIL` ou `GOOGLE` |
| `googleId` | String | ❌ | ID único do Google (se OAuth) |
| `verificado` | Boolean | ✅ | Email já confirmado? |
| `tokenVerificacaoEmail` | VarChar(64) | ❌ | Token de confirmação de email |
| `tokenVerificacaoExpira` | DateTime | ❌ | Expiração do token de verificação |
| `tokenResetSenha` | VarChar(64) | ❌ | Token de recuperação de senha (só o hash) |
| `tokenResetExpira` | DateTime | ❌ | Expiração do token de reset |
| `termosAceitosEm` | DateTime | ❌ | Quando aceitou os termos |
| `termosVersao` | VarChar(20) | ❌ | Versão aceita; diferente da atual, o sistema pergunta de novo |
| `criadoEm` | DateTime | ✅ | Data de cadastro |
| `atualizadoEm` | DateTime | ✅ | Última atualização |

---

## ⚙️ ConfiguracaoUsuario

Preferências e receitas fixas recorrentes do usuário. Tabela: `configuracoes_usuario`

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK único) | Dono das configs |
| `valorSalario` | Decimal(12,2) | Valor mensal do salário |
| `diaSalario` | Int (1-31) | Dia do mês em que cai |
| `valorVa` | Decimal(12,2) | Valor do Vale Alimentação |
| `diaVa` | Int | Dia em que cai o VA |
| `valorVr` | Decimal(12,2) | Valor do Vale Refeição |
| `diaVr` | Int | Dia em que cai o VR |
| `valorVt` | Decimal(12,2) | Valor do Vale Transporte |
| `diaVt` | Int | Dia em que cai o VT |
| `tema` | Enum | `CLARO` ou `ESCURO` |
| `gamificacaoAtiva` | Boolean | Módulo de gamificação ativo? |
| `googleCalendarAtivo` | Boolean | Integração com Google Calendar? |
| `googleCalendarId` | String | ID do calendário dedicado no Google |
| `googleCalendarEmail` | VarChar(180) | E-mail da conta Google conectada (OAuth) |
| `tokensGoogle` | Json | Tokens OAuth do Google (criptografados) |
| `limiteGastos` | Decimal(12,2) | Limite de gastos pra alerta |
| `rendaMensalPlanejada` | Decimal(12,2) | Renda mensal planejada (orçamento) |
| `valorPadraoPassagem` | Decimal(10,2) | Valor padrão da passagem de VT (uso) |
| `vtHabilitado` | Boolean | VT habilitado para o usuário? |
| `modoUso` | Enum | `ESTAGIARIO`, `CLT`, `PJ`, `PESSOA_FISICA` (RF-103) |
| `criadoEm` / `atualizadoEm` | DateTime | Timestamps |

---

## 🔑 TokenRenovacao

Controle de sessões ativas (refresh tokens opacos). Tabela: `tokens_renovacao`

### Arquitetura de sessão (RN-134, RN-135, RN-136)

| Camada | Comportamento |
|--------|----------------|
| **Cliente (browser)** | Cookies `pulso_access` (JWT, ~15 min) e `pulso_refresh` (`httpOnly`, `Secure` em prod, `SameSite=none` prod / `lax` dev, `path=/api`). Front usa `withCredentials` — **não** persiste tokens em `localStorage`. Implementação: `utils/authCookies.js`. |
| **Transporte alternativo** | Header `Authorization: Bearer` (access) ou body `refreshToken` em `/auth/refresh` e `/auth/logout` — fallback para scripts/OAuth exchange; fluxo normal do SPA é só cookie. |
| **Banco (`tokens_renovacao`)** | Valor opaco do refresh (96 hex chars, `crypto.randomBytes(48)`) armazenado **em texto** em `token` — lookup por igualdade exata, como ID de sessão. **Não é hasheado** (diferente de senha). Mitigação: cookie `httpOnly` + rotação single-use + revogação em reuse. |
| **Rotação** | Cada `POST /auth/refresh` revoga o token apresentado e emite outro, mantendo `expiraEm` original da sessão. |
| **Reuse detectado** | Reapresentar refresh já revogado → `revokeAllRefreshTokensForUser` (logout global da sessão). |
| **Logout** | `POST /auth/logout` revoga o refresh atual e limpa cookies. |
| **Troca de senha** | Invalida todos os refresh tokens do usuário (RN-136). |

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Dono |
| `token` | String único | Valor opaco do refresh (texto no banco — ver tabela acima) |
| `expiraEm` | DateTime | 7 dias (padrão) ou 30 dias com "Lembrar-me" no login |
| `revogado` | Boolean | Se foi invalidado (rotação, logout ou reuse) |
| `criadoEm` | DateTime | Criação |
| `revogadoEm` | DateTime | Quando foi revogado |

> **Endurecimento futuro (opcional):** persistir apenas hash (ex.: SHA-256) do refresh no banco exigiria alterar `authRepository.findRefreshToken` / rotação — hoje não implementado; cookie `httpOnly` + rotação cobrem o risco principal para MVP.

---

## 🏷️ Categoria

Categorias de receitas/despesas por usuário. Tabela: `categorias`

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String | ✅ | Identificador |
| `nome` | VarChar(60) | ✅ | Ex: "Alimentação" |
| `icone` | VarChar(40) | ❌ | Nome Lucide (ex: `UtensilsCrossed`, `Bus`) |
| `cor` | VarChar(7) | ✅ | Hex `#RRGGBB` (default `#7C3AED`) |
| `tipo` | Enum | ✅ | `RECEITA` ou `DESPESA` |
| `padrao` | Boolean | ✅ | `true` = categoria do catálogo inicial (RN-165) |
| `grupoBeneficio` | Enum? | ❌ | `ALIMENTACAO`, `COMPRAS`, `TRANSPORTE` — compatibilidade VA/VR/VT (RF-NOVO-C2); null = sem grupo |
| `usuarioId` | String | ❌ | FK do dono (null permitido no schema; seed usa id do usuário) |
| `criadoEm` | DateTime | ✅ | Timestamp |

**Índice único:** `(usuarioId, nome, tipo)`

---

## 💳 Transacao

Receitas e despesas. Tabela: `transacoes`

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String | ✅ | Identificador |
| `usuarioId` | String (FK) | ✅ | Dono |
| `categoriaId` | String (FK) | ❌ | Categoria vinculada — nula em transferências (RF-140) |
| `tipo` | Enum | ✅ | `RECEITA`, `DESPESA` ou `TRANSFERENCIA` |
| `recurso` | Enum | ✅ | `DINHEIRO`, `VA`, `VR`, `VT`, `POUPANCA` |
| `recursoDestino` | Enum | ❌ | Recurso de destino — usado apenas quando `tipo = TRANSFERENCIA` (RF-140) |
| `valor` | Decimal(12,2) | ✅ | Valor (sempre > 0) |
| `descricao` | VarChar(255) | ❌ | Descrição livre |
| `data` | DateTime | ✅ | Data da transação |
| `recorrente` | Boolean | ✅ | Se repete periodicamente |
| `regraRecorrencia` | String | ❌ | JSON com frequência, `ateQuando`, `dataFim` |
| `paiId` | String | ❌ | Transação “mãe” se gerada por recorrência |
| `criadoEm` / `atualizadoEm` | DateTime | ✅ | Timestamps |

**Regras de negócio (validação recurso × categoria):**
- ❌ Alimentação **não** pode usar `VT`
- ❌ `VT` só com categoria Transporte (despesas)
- ❌ `VR` só com Alimentação; `VA` com Alimentação ou Compras
- ✅ Valor sempre > 0
- **Transferência (RF-140):** `tipo = TRANSFERENCIA` exige `recursoDestino` diferente de `recurso` e não tem `categoriaId`; excluída dos totais de receita/despesa (`calcularAgregados`/`montarResumo`) e dos marcadores do Calendário
- **Sugestão de categoria (RF-141):** endpoint `GET /transacoes/sugestao-categoria` compara a descrição informada com o histórico do usuário (mesmo `tipo`) via similaridade de bigramas (`categorySuggestionUtils.js`), sem persistir nada

---

## 🏷️ Tag

Etiquetas do usuário para classificar transações. Tabela: `tags`

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `nome` | VarChar(40) | Nome da tag (único por usuário) |
| `icone` | VarChar(40) | Nome Lucide (default `Tag`) |
| `cor` | VarChar(7) | Hex `#RRGGBB` (default `#71717A`) |
| `usuarioId` | String (FK) | Dono |

---

## 🔗 TransacaoTag

Relação N:N entre Transação ↔ Tags. Tabela: `transacoes_tags`

| Campo | Descrição |
|---|---|
| `transacaoId` | FK da transação |
| `tagId` | FK da tag |

---

## 🎯 Meta

Objetivos de economia do usuário.

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String | ✅ | Identificador |
| `usuarioId` | String (FK) | ✅ | Dono |
| `nome` | VarChar(100) | ✅ | Ex: "Viagem Japão" |
| `valorAlvo` | Decimal(12,2) | ✅ | Valor a atingir |
| `valorAtual` | Decimal(12,2) | ✅ | Já guardado (default 0) |
| `prazo` | DateTime | ✅ | Data limite |
| `tipo` | Enum | ✅ | `CURTO_PRAZO` ou `LONGO_PRAZO` |
| `status` | Enum | ✅ | `ATIVA`, `PAUSADA`, `CONCLUIDA`, `CANCELADA` |
| `prioridade` | Enum | ❌ | `ALTA`, `MEDIA`, `BAIXA` |
| `descricao` | VarChar(500) | ❌ | Descrição opcional |
| `concluidaEm` | DateTime | ❌ | Data da conclusão |
| `criadoEm` / `atualizadoEm` | DateTime | ✅ | Timestamps |

---

## 💰 AporteMeta

Histórico de aportes em cada meta.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `metaId` | String (FK) | Meta vinculada |
| `valor` | Decimal(12,2) | Valor do aporte |
| `data` | DateTime | Data do aporte |
| `criadoEm` | DateTime | Timestamp |

---

## ✈️ Viagem

Planejamento de viagens com orçamento.

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String | ✅ | Identificador |
| `usuarioId` | String (FK) | ✅ | Dono |
| `destino` | VarChar(120) | ✅ | Ex: "Tóquio" |
| `moeda` | VarChar(3) | ✅ | Código ISO (USD, JPY, EUR) |
| `dataPrevista` | DateTime | ✅ | Data prevista da viagem |
| `metaId` | String | ❌ | FK opcional — meta vinculada |
| `criadoEm` / `atualizadoEm` | DateTime | ✅ | Timestamps |

---

## 🧳 DespesaViagem

Pretensões de gastos dentro da viagem.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `viagemId` | String (FK) | Viagem |
| `categoria` | Enum | `TRANSPORTE`, `HOSPEDAGEM`, `ALIMENTACAO`, `PASSEIOS`, `COMPRAS`, `OUTROS` |
| `categoriaId` | String | FK opcional — vincular a Categoria do usuário |
| `descricao` | VarChar(255) | Descrição |
| `valorEstimado` | Decimal(12,2) | Valor estimado na moeda local |
| `criadoEm` | DateTime | Timestamp |

---

## 💱 MoedaFavorita

Moedas favoritas do usuário para acesso rápido.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Dono |
| `codigo` | VarChar(3) | Código ISO (USD, EUR, ARS) |
| `criadoEm` | DateTime | Timestamp |

---

## 📅 Lembrete

Lembretes de contas a pagar (sincronizáveis com Google Calendar).

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String | ✅ | Identificador |
| `usuarioId` | String (FK) | ✅ | Dono |
| `titulo` | VarChar(120) | ✅ | Título do lembrete |
| `valor` | Decimal(12,2) | ❌ | Valor opcional |
| `dataVencimento` | DateTime | ✅ | Data de vencimento |
| `horaLembrete` | String | ✅ | Horário (`HH:MM`, padrão `10:00`) usado no evento sincronizado com o Google Agenda |
| `antecedencia` | Enum | ✅ | `NO_DIA`, `UM_DIA`, `TRES_DIAS`, `CINCO_DIAS`, `UMA_SEMANA` |
| `categoria` | Enum | ✅ | `CategoriaLembrete` (ex.: `ALUGUEL`, `LUZ`, `FATURA_CARTAO`, `OUTRO`) |
| `pago` | Boolean | ✅ | Já foi pago? |
| `googleEventId` | String | ❌ | ID do evento no Calendar |
| `sincronizado` | Boolean | ✅ | Sincronizado com Google? |
| `repetirMensal` | Boolean | ✅ | Recria o lembrete automaticamente todo mês |
| `diaRecorrencia` | Int | ❌ | Dia do mês (1–28) para a recorrência |
| `criadoEm` / `atualizadoEm` | DateTime | ✅ | Timestamps |

---

## 🛒 ItemPlanejamentoCompra

Itens de uma lista de desejos, com simulação de parcelamento e vínculo opcional a uma meta. Tabela: `itens_planejamento_compra`

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String | ✅ | Identificador |
| `usuarioId` | String (FK) | ✅ | Dono |
| `nome` | VarChar(120) | ✅ | Nome do item desejado |
| `valorEstimado` | Decimal(12,2) | ✅ | Valor estimado do item |
| `prioridade` | Enum | ✅ | `Prioridade` (`ALTA`, `MEDIA`, `BAIXA`) |
| `categoria` | Enum | ✅ | `CategoriaItemCompra`, inferida automaticamente pelo nome (default `OUTROS`) |
| `observacoes` | VarChar(300) | ❌ | Notas livres |
| `linkProduto` | VarChar(500) | ❌ | Link da loja |
| `imagemUrl` | VarChar(2048) | ❌ | Imagem (upload próprio ou sugerida) |
| `simularParcelas` | Boolean | ✅ | Se deve simular parcelamento |
| `parcelas` | Int | ✅ | Quantidade de parcelas simuladas (padrão 12) |
| `metaId` | String (FK) | ❌ | Meta vinculada, opcional |
| `status` | Enum | ✅ | `StatusItemCompra` (`DESEJADO`, `COMPRADO`) |
| `compradoEm` | DateTime | ❌ | Quando foi marcado como comprado |
| `transacaoId` | String (FK, único) | ❌ | Transação gerada ao marcar "Comprei!" |
| `criadoEm` / `atualizadoEm` | DateTime | ✅ | Timestamps |

**Regra de comprometimento (RN-090/RN-091):** `parcela ÷ renda_mensal × 100` — ≤20% saudável, 21–30% atenção, >30% arriscado.

---

## 🚌 VendaVt

Registro de VT vendido pelo usuário.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Dono |
| `nomeComprador` | VarChar(120) | Nome de quem comprou |
| `dataVenda` | DateTime | Data da venda |
| `valorNominal` | Decimal(12,2) | Valor "de face" do VT |
| `valorRecebido` | Decimal(12,2) | Valor realmente recebido |
| `criadoEm` | DateTime | Timestamp |

**Regra**: `valorRecebido` geralmente é menor que `valorNominal` (diferença = perda na venda).

---

## 🎫 UsoVt

Registro de passagens efetivamente usadas.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Dono |
| `quantidade` | Int | Qtd de passagens |
| `valorPorPassagem` | Decimal(10,2) | Valor unitário |
| `data` | DateTime | Data do uso |
| `criadoEm` | DateTime | Timestamp |

---

## 🔥 Sequencia

Streak + XP + Nível de gamificação.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK único) | Dono |
| `sequenciaAtual` | Int | Dias consecutivos atuais |
| `maiorSequencia` | Int | Recorde pessoal |
| `xp` | Int | Pontos acumulados |
| `nivel` | Enum | `INICIANTE`, `CONSCIENTE`, `ESTRATEGISTA`, `INVESTIDOR` |
| `ultimaAtividade` | DateTime | Último dia com registro |
| `atualizadoEm` | DateTime | Timestamp |

---

## 🏆 Conquista

Catálogo global de conquistas (seed).

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `codigo` | VarChar(60) único | Identificador técnico (ex: `PRIMEIRA_META`) |
| `nome` | VarChar(100) | Nome visível (ex: "Sonhador") |
| `descricao` | VarChar(255) | Descrição da conquista |
| `icone` | VarChar(40) | Nome do ícone lucide |
| `criterio` | Json | Regras de desbloqueio |
| `recompensaXp` | Int | XP ao desbloquear |

---

## 🎖️ ConquistaUsuario

Conquistas desbloqueadas por cada usuário.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Dono |
| `conquistaId` | String (FK) | Qual conquista |
| `desbloqueadaEm` | DateTime | Quando desbloqueou |

---

## 🎲 DesafioMensal

Desafios personalizados gerados pela Gemini.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Dono |
| `titulo` | VarChar(120) | Título do desafio |
| `descricao` | VarChar(500) | Descrição |
| `criterio` | Json | Regras de avaliação |
| `mes` | Int (1-12) | Mês |
| `ano` | Int | Ano |
| `progresso` | Decimal(5,2) | Percentual (0-100) |
| `concluido` | Boolean | Foi concluído? |
| `concluidoEm` | DateTime | Quando concluiu |
| `criadoEm` | DateTime | Timestamp |

---

## 💬 MensagemChat

Histórico do chatbot Gemini.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Dono |
| `papel` | VarChar(20) | `user` ou `assistant` |
| `conteudo` | Text | Conteúdo da mensagem |
| `criadoEm` | DateTime | Timestamp |

---

## 📊 HistoricoScore

Evolução do score de saúde financeira.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Dono |
| `score` | Int (0-100) | Valor calculado |
| `detalhes` | Json | Breakdown do cálculo |
| `criadoEm` | DateTime | Timestamp |

**Faixas do score:**

| Faixa | Label | Indicador |
|---|---|---|
| 0-30 | Crítico | 🔴 |
| 31-50 | Alerta | 🟡 |
| 51-70 | Regular | 🔵 |
| 71-90 | Bom | 🟢 |
| 91-100 | Excelente | 🟣 |

---

## 👥 Grupo

Grupos para metas/viagens coletivas.

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String | ✅ | Identificador |
| `nome` | VarChar(100) | ✅ | Nome do grupo |
| `descricao` | VarChar(500) | ❌ | Descrição |
| `codigoConvite` | String único | ✅ | Código/link de convite |
| `criadorId` | String (FK) | ✅ | Quem criou |
| `criadoEm` / `atualizadoEm` | DateTime | ✅ | Timestamps |

---

## 👤 MembroGrupo

Relação N:N entre Usuários ↔ Grupos.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `grupoId` | String (FK) | Grupo |
| `usuarioId` | String (FK) | Membro |
| `papel` | Enum | `ADMIN` ou `MEMBRO` |
| `entrouEm` | DateTime | Quando entrou |

---

## ✈️ ViagemGrupo

Viagens planejadas pelo grupo.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `grupoId` | String (FK) | Grupo |
| `destino` | VarChar(120) | Destino |
| `moeda` | VarChar(3) | Moeda local |
| `dataPrevista` | DateTime | Data prevista |
| `criadoEm` / `atualizadoEm` | DateTime | Timestamps |

---

## 🧳 DespesaViagemGrupo

Pretensões de cada membro na viagem do grupo.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `viagemGrupoId` | String (FK) | Viagem do grupo |
| `adicionadoPorId` | String (FK) | Quem adicionou |
| `categoria` | Enum | Mesma de DespesaViagem |
| `descricao` | VarChar(255) | Descrição |
| `valorEstimado` | Decimal(12,2) | Valor estimado |
| `criadoEm` | DateTime | Timestamp |

---

## 🎯 MetaGrupo

Metas coletivas do grupo.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `grupoId` | String (FK) | Grupo |
| `nome` | VarChar(100) | Nome |
| `valorAlvo` | Decimal(12,2) | Valor-alvo |
| `valorAtual` | Decimal(12,2) | Já guardado |
| `prazo` | DateTime | Prazo |
| `status` | Enum | `ATIVA`, `PAUSADA`, `CONCLUIDA`, `CANCELADA` |
| `descricao` | VarChar(500) | Descrição |
| `criadoEm` / `atualizadoEm` | DateTime | Timestamps |

---

## 💵 AporteMetaGrupo

Quem contribuiu e com quanto em cada meta do grupo.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `metaGrupoId` | String (FK) | Meta do grupo |
| `usuarioId` | String (FK) | Quem contribuiu |
| `valor` | Decimal(12,2) | Valor |
| `data` | DateTime | Data |
| `criadoEm` | DateTime | Timestamp |

---

## 💬 MensagemChatGrupo

Chat interno do grupo.

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `grupoId` | String (FK) | Grupo |
| `usuarioId` | String (FK) | Autor |
| `conteudo` | Text | Mensagem |
| `criadoEm` | DateTime | Timestamp |

---

## 💸 Divisao

Despesa compartilhada com participantes por nome livre (sem exigir conta Pulso — mesmo padrão de Dívidas Pessoais). Tabela: `divisoes`

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String | ✅ | Identificador |
| `usuarioId` | String (FK) | ✅ | Organizador (dono do registro) |
| `titulo` | VarChar(120) | ✅ | Ex: "Jantar no Outback" |
| `valorTotal` | Decimal(12,2) | ✅ | Valor total da despesa |
| `tipo` | Enum | ✅ | `TipoRateioDivisao`: `IGUAL` ou `PERSONALIZADA` |
| `status` | Enum | ✅ | `StatusDivisao`: `ATIVA` ou `QUITADA` |
| `data` | Date | ✅ | Data da despesa |
| `icone` | VarChar(40) | ❌ | Ícone Lucide |
| `cor` | VarChar(20) | ❌ | Cor do card |
| `observacao` | VarChar(250) | ❌ | Notas livres |
| `quitadaEm` | DateTime | ❌ | Quando todos os participantes pagaram |
| `criadoEm` / `atualizadoEm` | DateTime | ✅ | Timestamps |

**Regras:** rateio em aritmética de centavos determinística (RNF-016); passa para `QUITADA` automaticamente quando todos os participantes ficam `PAGO`, e reabre se algum pagamento for desfeito; edição de participantes/valores bloqueada se já houver pagamento manual registrado; exclusão bloqueada se quitada (limpeza automática após 180 dias via `expenseSplitCleanupJob`).

---

## 🙋 DivisaoParticipante

Cada pessoa envolvida em uma `Divisao`, incluindo o organizador (linha com `ehOrganizador = true`, exibida como "Você"). Tabela: `divisao_participantes`

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | String | ✅ | Identificador |
| `divisaoId` | String (FK) | ✅ | Divisão à qual pertence |
| `nome` | VarChar(120) | ✅ | Nome livre, único (case-insensitive) por divisão e diferente de "Você" |
| `valor` | Decimal(12,2) | ✅ | Parte do participante nesta divisão |
| `ehOrganizador` | Boolean | ✅ | `true` para a linha do próprio usuário dono |
| `pagouAConta` | Boolean | ✅ | Se foi quem adiantou o valor total |
| `status` | Enum | ✅ | `StatusParticipanteDivisao`: `PENDENTE` ou `PAGO` |
| `dataPagamento` | DateTime | ❌ | Quando foi marcado como pago |
| `criadoEm` / `atualizadoEm` | DateTime | ✅ | Timestamps |

**Relação com Lembrete:** N:N (`divisaoParticipantes` ↔ `Lembrete.divisaoParticipantes`, tabela de junção `_DivisaoParticipanteToLembrete`, `ON DELETE CASCADE` nos dois lados) — um único lembrete de cobrança (RF-120) pode cobrir 1+ participantes pendentes. O lembrete é cancelado automaticamente quando todos os participantes que ele cobre já pagaram, e removido junto se a `Divisao` for excluída.

---

## 📊 Orcamento

Limite mensal por categoria de despesa. Tabela: `orcamentos`

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Dono |
| `categoriaId` | String (FK) | Categoria de despesa |
| `mesReferencia` | Date | Primeiro dia do mês de referência |
| `limiteValor` | Decimal(12,2) | Valor máximo planejado |
| `criadoEm` / `atualizadoEm` | DateTime | Timestamps |

**Constraint:** único por `(usuarioId, categoriaId, mesReferencia)`.

---

## 🔔 Notificacao

Alertas in-app para o usuário. Tabela: `notificacoes`

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String | Identificador |
| `usuarioId` | String (FK) | Destinatário |
| `tipo` | Enum | `TipoNotificacao` (ex.: `ALERTA_ORCAMENTO`, `ORCAMENTO_ESTOURADO`) |
| `titulo` | VarChar(120) | Título exibido |
| `mensagem` | VarChar(500) | Corpo opcional |
| `lida` | Boolean | Já foi lida? |
| `linkAcao` | VarChar(255) | Rota de destino no frontend |
| `metadados` | Json | Dados extras (categoria, percentual, etc.) |
| `criadoEm` | DateTime | Timestamp |

---

## 📊 Resumo Geral

| # | Categoria | Entidades | Total |
|---|---|---|---|
| 1 | 👤 Usuário | Usuario, ConfiguracaoUsuario, TokenRenovacao | 3 |
| 2 | 💳 Financeiro | Categoria, Transacao, Tag, TransacaoTag | 4 |
| 3 | 🎯 Metas | Meta, AporteMeta | 2 |
| 4 | ✈️ Viagens | Viagem, DespesaViagem | 2 |
| 5 | 💱 Câmbio | MoedaFavorita | 1 |
| 6 | 📅 Lembretes | Lembrete | 1 |
| 7 | 🚌 VT | VendaVt, UsoVt | 2 |
| 8 | 📊 Orçamento & Alertas | Orcamento, Notificacao | 2 |
| 9 | 🎮 Gamificação | Sequencia, Conquista, ConquistaUsuario, DesafioMensal | 4 |
| 10 | 🤖 IA | MensagemChat, HistoricoScore | 2 |
| 11 | 👥 Grupos | Grupo, MembroGrupo, ViagemGrupo, DespesaViagemGrupo, MetaGrupo, AporteMetaGrupo, MensagemChatGrupo | 7 |
| 12 | 🛒 Planejamento de Compra | ItemPlanejamentoCompra | 1 |
| 13 | 💸 Divisão de Despesas | Divisao, DivisaoParticipante | 2 |
| | | **TOTAL** | **33** |

---

## 🎨 Enums Disponíveis

| Enum | Valores |
|---|---|
| `ProvedorAuth` | `EMAIL`, `GOOGLE` |
| `TipoTransacao` | `RECEITA`, `DESPESA`, `TRANSFERENCIA` |
| `TipoRecurso` | `DINHEIRO`, `VA`, `VR`, `VT`, `POUPANCA` |
| `StatusMeta` | `ATIVA`, `PAUSADA`, `CONCLUIDA`, `CANCELADA` |
| `TipoMeta` | `CURTO_PRAZO`, `LONGO_PRAZO` |
| `TipoCategoria` | `RECEITA`, `DESPESA` |
| `CategoriaDespesaViagem` | `TRANSPORTE`, `HOSPEDAGEM`, `ALIMENTACAO`, `PASSEIOS`, `COMPRAS`, `OUTROS` |
| `Tema` | `CLARO`, `ESCURO` |
| `AntecedenciaLembrete` | `NO_DIA`, `UM_DIA`, `TRES_DIAS`, `CINCO_DIAS`, `UMA_SEMANA` |
| `CategoriaItemCompra` | `ELETRONICOS`, `CASA_ELETRODOMESTICOS`, `VESTUARIO`, `VEICULO`, `ACESSORIOS`, `OUTROS` |
| `StatusItemCompra` | `DESEJADO`, `COMPRADO` |
| `PapelGrupo` | `ADMIN`, `MEMBRO` |
| `NivelFinanceiro` | `INICIANTE`, `CONSCIENTE`, `ESTRATEGISTA`, `INVESTIDOR` |
| `ModoUso` | `ESTAGIARIO`, `CLT`, `PJ`, `PESSOA_FISICA` |
| `Prioridade` | `ALTA`, `MEDIA`, `BAIXA` |
| `TipoRateioDivisao` | `IGUAL`, `PERSONALIZADA` |
| `StatusDivisao` | `ATIVA`, `QUITADA` |
| `StatusParticipanteDivisao` | `PENDENTE`, `PAGO` |
| `CategoriaLembrete` | `ALUGUEL`, `CONDOMINIO`, `IPTU`, `LUZ`, `AGUA`, `GAS`, `INTERNET`, `FATURA_CARTAO`, `OUTRO`, … (ver schema) |
| `TipoNotificacao` | `RECEITA_REGISTRADA`, `DESPESA_REGISTRADA`, `TRANSFERENCIA_REGISTRADA`, `META_ATINGIDA`, `ALERTA_ORCAMENTO`, `ORCAMENTO_ESTOURADO` |

---

## 🔗 Relações Importantes

```
Usuario (1) ──── (1) ConfiguracaoUsuario
  (1) ──── (1) Sequencia
  (1) ──── (N) Transacao ──── (0:1) Categoria [nula em TRANSFERENCIA]
                        └──── (N:N) Tag
  (1) ──── (N) Meta ──── (N) AporteMeta
                    └──── (0:1) Viagem
  (1) ──── (N) Viagem ──── (N) DespesaViagem
  (1) ──── (N) Lembrete
  (1) ──── (N) ItemPlanejamentoCompra ──── (0:1) Meta
                                     └──── (0:1) Transacao
  (1) ──── (N) Orcamento ──── (N) Categoria
  (1) ──── (N) Notificacao
  (1) ──── (N) VendaVt, UsoVt
  (1) ──── (N) MoedaFavorita
  (1) ──── (N) ConquistaUsuario ──── (N) Conquista
  (1) ──── (N) DesafioMensal
  (1) ──── (N) MensagemChat
  (1) ──── (N) HistoricoScore
  (N:N) ── Grupo (via MembroGrupo)
  (1) ──── (N) Divisao ──── (N) DivisaoParticipante ──── (N:N) Lembrete

Grupo ──── (N) ViagemGrupo ──── (N) DespesaViagemGrupo
──── (N) MetaGrupo ──── (N) AporteMetaGrupo
──── (N) MensagemChatGrupo
```

---

## 📝 Notas

- **Fonte de verdade:** alterações de modelo → editar `prisma/schema.prisma` e rodar `npm run db:migrate`
- **Timestamps:** `criadoEm` e `atualizadoEm` gerenciados pelo Prisma (`@default(now())`, `@updatedAt`)
- **IDs:** `cuid()` em todas as entidades
- **Valores monetários:** `Decimal(12,2)` (ou `Decimal(10,2)` em `UsoVt.valorPorPassagem`)
- **Cores:** hex `#RRGGBB` (7 caracteres)
- **Ícones:** string com nome Lucide (ex: `UtensilsCrossed`, `Banknote`) — ver `web/src/components/badges/iconRegistry.jsx`
- **Moedas:** ISO 4217, 3 letras (`USD`, `BRL`, `EUR`)
- **Tokens Google:** criptografados em repouso (AES-256-GCM, `utils/googleTokenCrypto.js`) antes de persistir em `tokensGoogle` — chave via env `GOOGLE_TOKENS_ENCRYPTION_KEY`
- **Refresh tokens (sessão):** transporte em cookie `httpOnly` (`pulso_refresh`); persistência opaca em `tokens_renovacao.token` (texto, não hash) — ver seção [TokenRenovacao](#-tokenrenovacao)
- **Recorrência:** `regraRecorrencia` armazena JSON (`frequencia`, `ateQuando`, `dataFim`), não RRULE RFC 5545
- **Nomes de tabela:** ver `@@map` em cada model no schema Prisma