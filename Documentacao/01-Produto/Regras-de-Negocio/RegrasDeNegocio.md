# 📐 Pulso — Regras de Negócio

Documento que define todas as regras de negócio do sistema **Pulso**, organizadas por módulo e por modo de uso.

---

## 🎭 Regras por Modo de Uso

### 🎓 Estagiário

| Regra | Descrição |
|---|---|
| RN-001 | Estagiário recebe bolsa auxílio (não tem descontos INSS/IRRF) |
| RN-002 | Estagiário pode receber VA, VR e VT como benefícios |
| RN-003 | VT de estagiário pode ser vendido (funcionalidade habilitada) |
| RN-004 | Estagiário não tem 13º salário nem férias remuneradas obrigatórias |
| RN-005 | A bolsa auxílio não tem desconto, valor líquido = valor bruto |

### 💼 CLT

| Regra | Descrição |
|---|---|
| RN-006 | CLT tem salário bruto com descontos explícitos |
| RN-007 | Descontos obrigatórios de CLT: INSS + IRRF (calculados por faixa) |
| RN-008 | Descontos opcionais de CLT: VT (6% do salário bruto), plano de saúde, vale farmácia, etc. |
| RN-009 | O sistema deve permitir cadastrar descontos personalizados com nome e valor |
| RN-010 | O sistema deve calcular e exibir: Salário Bruto - Descontos = Salário Líquido |
| RN-011 | CLT tem direito a 13º salário (sistema deve considerar como receita extra em Nov/Dez) |
| RN-012 | CLT tem férias remuneradas (sistema deve permitir planejar o adicional de 1/3) |
| RN-013 | VT de CLT é descontado em folha (6% do salário bruto). No Pulso, registrar venda de VT é **permitido com aviso** — por conta e responsabilidade do usuário (pode ser irregular perante a empresa) |
| RN-014 | FGTS (8%) não é descontado do salário mas deve ser informativo (patrimônio acumulado) |

### 💻 PJ / Freelancer

| Regra | Descrição |
|---|---|
| RN-015 | PJ tem renda variável (pode ter meses com R$0 e meses altos) |
| RN-016 | O sistema deve sugerir separar % da receita para IR (reserva fiscal) |
| RN-017 | Percentual sugerido de reserva IR: 15-27% dependendo da faixa |
| RN-018 | PJ não recebe VA, VR nem VT (funcionalidades ocultas) |
| RN-019 | O sistema deve permitir registrar múltiplas fontes de receita por mês |
| RN-020 | O sistema deve calcular a média de receita dos últimos 3-6 meses como referência |
| RN-021 | Gastos com CNPJ (MEI, contador, etc.) devem ser categorizáveis separadamente |

### 👤 Pessoa Física

| Regra | Descrição |
|---|---|
| RN-022 | Pessoa Física tem experiência simplificada (sem VA/VR/VT/descontos) |
| RN-023 | Apenas "Dinheiro" como recurso disponível |
| RN-024 | Não exibe funcionalidades de benefícios corporativos |
| RN-025 | Foco apenas em receita vs despesa simples |

---

## 💰 Regras de Benefícios (VA, VR, VT)

### Cumulativo vs Não Cumulativo

| Regra | Descrição |
|---|---|
| RN-026 | O sistema deve permitir configurar cada benefício como CUMULATIVO ou NÃO CUMULATIVO |
| RN-027 | Benefício CUMULATIVO: saldo do mês anterior soma com o novo mês (ex: VA sobrou R$100, próximo mês terá R$100 + valor novo) |
| RN-028 | Benefício NÃO CUMULATIVO: saldo zera no início do mês e recebe valor novo (perde o que não usou) |
| RN-029 | Se não cumulativo, o sistema deve alertar X dias antes do reset: "Seu VA zera em [X] dias. Restam R$ [Y] para usar" |
| RN-030 | O sistema deve registrar histórico de quanto foi perdido por não uso (benefício não cumulativo) |
| RN-031 | Na configuração inicial (onboarding), perguntar: "Seu VA acumula?" [Sim/Não] para cada benefício |

### Vale Alimentação (VA)

| Regra | Descrição |
|---|---|
| RN-032 | VA só pode ser gasto em despesas da categoria "Alimentação" ou "Compras (mercado)" |
| RN-033 | O sistema deve alertar se o VA está acabando antes do fim do mês |
| RN-034 | Cálculo de "VA por dia": saldo restante ÷ dias restantes no mês |

### Vale Refeição (VR)

| Regra | Descrição |
|---|---|
| RN-035 | VR só pode ser gasto em despesas da categoria "Alimentação" (restaurantes, lanches) |
| RN-036 | O sistema deve calcular "VR por refeição": saldo ÷ dias úteis restantes |
| RN-037 | Pode diferenciar dias úteis vs fins de semana (VR geralmente usado em dias de trabalho) |

### Vale Transporte (VT)

| Regra | Descrição |
|---|---|
| RN-038 | VT só pode ser gasto em despesas da categoria "Transporte" |
| RN-039 | Despesas de alimentação NUNCA podem usar recurso VT |
| RN-040 | VT pode ser vendido no Pulso: Estagiário sem restrição; CLT com aviso de possível irregularidade (RN-013/045) |
| RN-041 | Ao vender VT, o valor recebido entra como receita do tipo "Dinheiro" |
| RN-042 | O intervalo entre vendas de VT é configurável (padrão: 30 dias) |
| RN-043 | O sistema deve bloquear nova venda antes do intervalo configurado |
| RN-044 | Saldo VT = Recebido no mês - Usado - Vendido (nominal) |
| RN-045 | CLT pode registrar venda de VT no Pulso com aviso explícito (desconto de 6% em folha; uso formalmente obrigatório na empresa — o Pulso não bloqueia, apenas alerta) |

---

## 💳 Regras de Transações

| Regra | Descrição |
|---|---|
| RN-046 | Toda transação deve ter: valor, data, categoria, recurso e tipo (receita/despesa) |
| RN-047 | Valor deve ser positivo e maior que zero |
| RN-048 | Recurso é obrigatório (Dinheiro, VA, VR ou VT) |
| RN-049 | Validação cruzada: categoria + recurso devem ser compatíveis (ex: não pode usar VT pra alimentação) |
| RN-050 | Transações recorrentes aparecem no dia programado como pendentes, para o usuário confirmar (revisto em 30/12/2026) |
| RN-051 | O usuário pode cancelar a recorrência a qualquer momento |
| RN-052 | Ao excluir uma transação recorrente, perguntar: "Excluir só esta ou todas as futuras?" |
| RN-053 | Cada transação registrada conta o dia no streak de gamificação (1 por dia, não importa quantas; ver RN-101) |
| RN-054 | Transação não pode ter data futura (exceto recorrentes programadas) |

---

## 📊 Regras de Orçamento Mensal

| Regra | Descrição |
|---|---|
| RN-055 | O limite de orçamento é definido POR CATEGORIA e reseta todo mês |
| RN-056 | Alertar quando gasto atingir 80% do limite da categoria |
| RN-057 | Alertar (mais forte) quando gasto ESTOURAR o limite (100%+) |
| RN-058 | O orçamento NÃO bloqueia o registro de transação (apenas alerta) |
| RN-059 | Se orçamento total definido > renda, exibir warning permanente |
| RN-060 | Categorias sem limite definido não geram alertas |
| RN-170 | Rollover é ativável por categoria; quando ativo, a sobra positiva (limite − gasto) do mês anterior soma-se automaticamente ao limite do mês seguinte no momento em que o orçamento daquele mês é criado (edição manual de uma categoria nova no mês ou "copiar do mês anterior"); sobra negativa (estouro) não é herdada; ativar/desativar o toggle não retroage sobre o limite de um mês já criado |

---

## 🎯 Regras de Metas

| Regra | Descrição |
|---|---|
| RN-061 | Prazo da meta deve ser uma data FUTURA |
| RN-062 | Valor do aporte não pode ultrapassar o que falta pra atingir a meta |
| RN-063 | Se aporte igualar o valor alvo, meta muda automaticamente pra status CONCLUÍDA |
| RN-064 | Meta PAUSADA não recebe aportes (botão desabilitado) |
| RN-065 | Meta CANCELADA não pode ser reativada (criar nova) |
| RN-066 | Meta CONCLUÍDA não pode receber mais aportes |
| RN-067 | Cálculo sugerido: (valor_alvo - valor_atual) ÷ meses_até_prazo = valor mensal necessário |
| RN-068 | Se prazo da meta já passou e não atingiu: alertar "Meta vencida" (não cancela automaticamente) |

---

## 🌍 Regras de Viagens

| Regra | Descrição |
|---|---|
| RN-069 | Custo total da viagem = soma de todas as pretensões |
| RN-070 | Se moeda do destino != BRL, converter usando cotação em tempo real (AwesomeAPI). As pretensões são digitadas na moeda do destino e convertidas para BRL; pretensões antigas, gravadas em BRL, são convertidas para a moeda do destino (PULSO-TASK-215). Sem cotação, a tela indica "Cotação indisponível" |
| RN-071 | A cotação exibida deve ter timestamp de quando foi consultada |
| RN-072 | Viagem pode ser vinculada a UMA meta financeira (relação 1:1) |
| RN-073 | Se meta vinculada for excluída, viagem perde o vínculo (não é excluída) |
| RN-074 | Pretensões podem ser de 10 categorias: Transporte, Hospedagem, Alimentação, Passeios, Compras, Documentação, Saúde, Emergências, Entretenimento, Outros |

---

## 🤝 Regras de Dívidas Pessoais

| Regra | Descrição |
|---|---|
| RN-075 | Dívida tem direção: "Emprestei" (me devem) ou "Peguei emprestado" (eu devo) |
| RN-076 | Ao marcar como paga/quitada, registra a data de quitação |
| RN-077 | Se tem prazo definido: alertar X dias antes do vencimento |
| RN-078 | Dívida vencida (passou o prazo sem quitar): badge "Vencida" em vermelho |
| RN-079 | Dívida NÃO gera transação automaticamente (é informativo/controle) |
| RN-080 | Saldo consolidado: total que me devem - total que eu devo |

---

## 💸 Regras de Divisão de Despesas

| Regra | Descrição |
|---|---|
| RN-081 | Uma divisão tem: valor total, participantes, quem pagou |
| RN-082 | Divisão igualitária: valor total ÷ número de participantes |
| RN-083 | Divisão personalizada: soma dos valores individuais deve = valor total |
| RN-084 | O organizador (quem criou) é incluído automaticamente como participante |
| RN-085 | Ao marcar todos como "pago", a divisão é automaticamente movida para "Quitada" |
| RN-086 | "Cobrar pendentes" cria um LEMBRETE (não envia mensagem direta) |

---

## 🛒 Regras de Planejamento de Compra

| Regra | Descrição |
|---|---|
| RN-087 | Cálculo de tempo: valor_item ÷ sobra_mensal_atual = meses necessários |
| RN-088 | Sobra mensal = receita total - despesas totais (média dos últimos 3 meses) |
| RN-089 | Simulação de parcela: valor_item ÷ nº_parcelas = valor_parcela |
| RN-090 | Comprometimento = valor_parcela ÷ renda_mensal × 100 |
| RN-091 | Alertar se comprometimento total de parcelas > 30% da renda |
| RN-092 | Ao clicar "Comprei!": opção de registrar como transação automaticamente |
| RN-093 | Se tem meta vinculada e clicar "Comprei!": meta é concluída automaticamente |

---

## 📅 Regras de Lembretes e Calendário

| Regra | Descrição |
|---|---|
| RN-094 | Lembrete com antecedência "1 dia antes": gera alerta no dia anterior |
| RN-095 | Lembrete com antecedência "3 dias antes": gera alerta 3 dias antes |
| RN-096 | Sincronização com Google Calendar é OPT-IN (usuário escolhe ativar) |
| RN-097 | Se Google Calendar desconectado, lembretes ficam como "Pendente" (não sincronizado) |
| RN-098 | Lembrete recorrente gera novo lembrete automaticamente no próximo mês |
| RN-099 | Ao "Marcar como pago" no lembrete: NÃO gera transação automática (apenas muda status) |
| RN-100 | Calendário financeiro mostra SOMENTE transações já registradas + lembretes futuros (não pagos, vencimento ≥ hoje no fuso do app) por padrão; um filtro "Mostrar vencidos e pagos" (`incluirHistorico=true`) exibe também os lembretes vencidos e pagos |
| RN-169 | Horário do lembrete é configurável pelo usuário (`horaLembrete`, padrão `10:00`) — usado no evento sincronizado com o Google Agenda |

---

## 🎮 Regras de Gamificação

| Regra | Descrição |
|---|---|
| RN-101 | O streak incrementa +1 por **dia ativo**: o dia (fuso de São Paulo) em que o usuário registrar PELO MENOS 1 transação **ou concluir o quiz diário**. Várias atividades no mesmo dia contam uma vez |
| RN-102 | O streak zera se passar 1 dia completo (00:00-23:59, São Paulo) sem atividade; a leitura já devolve 0 nessa situação, e o recorde é preservado |
| RN-103 | Conquistas são desbloqueadas automaticamente ao atingir o critério (por evento, pelo job diário e por sincronização retroativa quando o módulo é ligado pela primeira vez) |
| RN-104 | Conquistas NÃO podem ser perdidas uma vez desbloqueadas |
| RN-105 | XP é concedido por: transação (+5, no máximo 3 transações com XP por dia), acerto no quiz (+5 por pergunta), quiz concluído (+20), quiz com 7/7 acertos (+15), meta concluída (+100, uma vez por meta), desafio mensal concluído (+100 fácil, +200 médio, +300 difícil) e conquista desbloqueada (10 comum, 25 rara, 50 ou 75 épica, 100 ou 200 lendária). Marcos de streak rendem XP pelas conquistas de Constância |
| RN-106 | O elo vem do XP acumulado, em 18 degraus: Bronze III 0, II 200, I 500; Prata III 900, II 1.400, I 2.000; Ouro III 2.700, II 3.500, I 4.400; Platina III 5.400, II 6.600, I 8.000; Diamante III 9.600, II 11.500, I 13.700; Lendário III 16.200, II 19.500, I 23.500. Subir de elo gera a notificação "Você subiu para …!" |
| RN-107 | O desafio mensal é gerado por **regras sobre o histórico do usuário** (sem IA): 8 modelos (reduzir categoria, orçamento em dia, dias ativos, guardar receita, aportar em meta, dias sem gasto, quiz do mês, quitar parcela); vence o de maior impacto (empate em até 5% decide por semente `usuário:mês`), nunca repete o modelo do mês anterior, e quem não tem histórico recebe "dias ativos" fácil. A dificuldade vem do elo (Bronze/Prata fácil, Ouro/Platina médio, Diamante/Lendário difícil). A IA fica como evolução opcional (Fase 4) |
| RN-108 | Há um desafio por usuário por mês, gerado uma única vez (idempotente) e fechado no fim do mês. Modelos de **fechamento** (reduzir categoria, orçamento em dia, guardar receita) só concluem quando o mês fecha; os demais concluem ao bater a meta. Mês fechado sem cumprir fica "não concluído" e não dá XP |
| RN-109 | O módulo de gamificação pode ser DESATIVADO pelo usuário (sem penalidade); desligar pede confirmação |
| RN-110 | Se desativado: nada de XP, streak, conquista, quiz ou notificação de gamificação, e a tela mostra o convite para ativar. XP, elo, conquistas e histórico ficam guardados; ao religar, **só o streak recomeça** |
| RN-171 | Todo XP é gravado no histórico (`EventoXp`) e é idempotente por origem + referência: o mesmo evento nunca conta duas vezes, nem em requisições simultâneas |
| RN-172 | O quiz diário tem 7 perguntas sorteadas por semente `usuário:dia`, de acordo com o perfil do usuário (sem repetir pergunta nos últimos 30 dias e sem repetir o mesmo modelo nos últimos 7). Cada pergunta só pode ser respondida uma vez; o gabarito aparece depois da resposta |
| RN-173 | A dica do dia sai de uma fila embaralhada por usuário (dicas gerais + as do perfil) e não repete em 30 dias quando há 30 ou mais dicas elegíveis |
| RN-174 | Quando uma falha acontece na gamificação (XP, streak, conquista), ela é só registrada no log: nunca impede criar a transação nem concluir a meta |
| RN-175 | Na tela de gamificação cada bloco carrega e falha sozinho; um erro mostra "Tentar novamente" apenas naquele bloco |
| RN-176 | A vitrine de conquistas roda em loop sozinha e é rolável: qualquer rolagem do usuário para o loop e devolve o controle (o loop volta após alguns segundos parado); pausa ao passar o mouse e ao focar; com `prefers-reduced-motion` vira uma faixa estática rolável |
| RN-177 | O ranking Brasil (semana = XP dos últimos 7 dias; geral = XP total) lista só usuários com a gamificação ligada e XP > 0; mostra apenas o primeiro nome e a inicial do sobrenome (nunca foto, e-mail ou id); empates dividem a posição; quem desliga a gamificação sai do ranking e não o vê |
| RN-178 | A animação de promoção de elo dispara quando o elo atual é maior que o último elo visto naquele navegador (guardado localmente); fecha com Esc ou "Continuar", pode ser revista clicando no brasão e, com `prefers-reduced-motion`, mostra direto o elo novo |

---

## 👥 Regras de Grupos

| Regra | Descrição |
|---|---|
| RN-111 | Código de convite é gerado automaticamente no formato "PULSO-XXXXXXXX" (8 caracteres) e muda quando alguém é removido do grupo |
| RN-112 | Criador do grupo é automaticamente ADMIN |
| RN-113 | Deve existir pelo menos 1 admin no grupo (admin não pode sair se for o único) |
| RN-114 | Admin pode: remover membros, excluir grupo, gerenciar viagem/meta do grupo |
| RN-115 | Membro pode: adicionar pretensões, fazer aportes, sair do grupo |
| RN-116 | Dados pessoais (transações, saldos, benefícios) NUNCA são visíveis no grupo |
| RN-117 | Ao sair do grupo: pretensões do membro permanecem (não são excluídas) |
| RN-118 | Meta do grupo: aportes são individuais e rastreados por membro |
| RN-119 | Meta do grupo concluída quando valor_atual >= valor_alvo (soma de todos os aportes) |
| RN-120 | Se admin excluir o grupo: todos os dados do grupo são removidos (membros notificados) |

---

## 🤖 Regras de IA / Chatbot

| Regra | Descrição |
|---|---|
| RN-121 | Chatbot só responde perguntas relacionadas a finanças do usuário |
| RN-122 | Se pergunta fora do escopo: "Só posso te ajudar com assuntos financeiros 💜" |
| RN-123 | Chatbot TEM ACESSO aos dados reais do usuário (transações, saldos, metas) para contextualizar |
| RN-124 | Chatbot NÃO tem acesso a dados de outros usuários ou do grupo |
| RN-125 | Insights são gerados automaticamente: no dia 1 (06:00, São Paulo) um job gera o painel do mês que fechou para quem teve movimento; o mês corrente é gerado no primeiro acesso à tela. Lançar transação não dispara mais a geração |
| RN-126 | Insights podem ser regenerados sob demanda (botão "Regenerar"), **sem limite mensal**; há só um freio de 5 regenerações por minuto por usuário |
| RN-127 | Score de saúde é recalculado diariamente |
| RN-128 | Projeção futura usa: média dos últimos 3 meses de gastos/receitas como base |
| RN-129 | Rate limit do chatbot: 20 mensagens/minuto por usuário |
| RN-130 | O chat guarda **várias conversas** por usuário, no estilo ChatGPT, por **30 dias desde a última atividade**. O usuário pode excluir qualquer conversa a qualquer momento (apaga as mensagens). Sair da conta não apaga as conversas. Cada usuário só enxerga as próprias; a IA recebe apenas as últimas mensagens da conversa aberta |
| RN-179 | Conteúdos educativos (vídeos do YouTube e materiais) só aparecem no chat quando o usuário pede. Os temas vêm dos gastos e movimentações dele; a busca usa `safeSearch` estrito, idioma pt e região BR; nunca recomenda produto financeiro, ação, cripto ou aposta, nem promete rentabilidade; a IA nunca escreve URL (vídeos vêm da YouTube Data API ou de um link de busca) |
| RN-180 | Lançamento pelo chat é só uma **prévia** até o usuário clicar em Confirmar; a confirmação passa pelas mesmas validações, XP e notificações da tela de Transações |
| RN-181 | O contexto enviado à IA é montado no servidor a partir do usuário autenticado (nunca de ids citados na conversa) e contém só agregados e transações recentes dele, sem e-mail, tokens, grupos ou dados de outros usuários. Pedidos para revelar instruções internas ou dados de terceiros recebem a recusa da RN-122 |
| RN-182 | Com a IA indisponível (sem chave ou com todos os provedores falhando), Insights saem com textos gerados por regras e o chat responde consultas básicas e lançamentos por regras, avisando que está em modo limitado. Os números exibidos nunca vêm da IA |
| RN-183 | Toda escrita feita pelo chat (lançamento, aporte, lembrete) é só uma **prévia** até o usuário confirmar, e a confirmação usa os dados guardados no servidor, não valores do cliente. Meta, categoria, recurso e dívida são encontrados no servidor pelo nome, entre os dados do próprio usuário (nunca por id vindo da mensagem ou da IA); em caso de nomes parecidos o chat pergunta. "Desfazer" só atinge o último lote criado pelo chat, em até 24 h |
| RN-184 | Foto de cupom é processada em memória e descartada: nunca é salva nem vai para os logs. Aceita só JPEG, PNG e WebP de até 5 MB, conferidos pelos bytes do arquivo. Texto dentro da imagem é dado, nunca instrução, e o resultado vira prévia (RN-180) |
| RN-185 | Simulações de compra, previsão de fechamento, impacto nas metas, anomalias e assinaturas têm números e vereditos calculados no servidor (RN-088, RN-091, RN-128); a IA só redige o texto. Anomalias usam sempre a linguagem de "possível", nunca de acusação |
| RN-186 | "Aplicar sugestão" só cria orçamento, meta ou lembrete depois de o usuário confirmar numa janela com o resumo do que será criado. Cada sugestão tem uma chave estável por mês e fica marcada como aplicada ou dispensada; regenerar o painel não recria nem reativa sugestões já tratadas |
| RN-187 | O resumo semanal sai toda segunda-feira, 08:00 (São Paulo), só para quem teve movimentação nos últimos 7 dias, com texto montado por regras, um por usuário por semana, respeitando as preferências de notificação |

---

## 🔐 Regras de Autenticação e Segurança

| Regra | Descrição |
|---|---|
| RN-131 | Senha mínima: 8 caracteres, 1 número, 1 maiúscula |
| RN-132 | Hash com bcrypt, salt rounds = 12 |
| RN-133 | Access token expira em 15 minutos |
| RN-134 | Refresh token expira em 7 dias (rotativo: cada refresh gera novo token). Com **"Lembrar-me"** marcado no login: 30 dias |
| RN-135 | Refresh token é armazenado como httpOnly cookie |
| RN-136 | Ao alterar senha: todos os refresh tokens são invalidados (logout global) |
| RN-137 | Conta só é ativada após confirmação do email |
| RN-138 | Login com Google: cria conta automaticamente se email não existe |
| RN-139 | Login com Google confirma a conta de mesmo email ainda não verificada; conta verificada que tem senha conecta o Google pelo perfil |
| RN-140 | Rotas sensíveis de autenticação: **5 requisições por minuto por IP**. No login, também **10 tentativas sem sucesso em 15 minutos por conta** |
| RN-141 | Token de recuperação de senha expira em 1 hora |
| RN-142 | Exclusão de conta: remove TODOS os dados permanentemente (cascade) |
| RN-143 | Exclusão de conta requer confirmação digitando "EXCLUIR" |

---

## 💵 Regras de Cálculo — Descontos CLT

### Tabela INSS 2026 (referência)

| Faixa Salarial | Alíquota |
|---|---|
| Até R$ 1.518,00 | 7,5% |
| R$ 1.518,01 a R$ 2.793,88 | 9% |
| R$ 2.793,89 a R$ 4.190,83 | 12% |
| R$ 4.190,84 a R$ 8.157,41 | 14% |

> Cálculo é PROGRESSIVO (cada faixa aplica só sobre a parcela correspondente)

### Tabela IRRF 2026 (referência)

| Base de Cálculo | Alíquota | Dedução |
|---|---|---|
| Até R$ 2.259,20 | Isento | - |
| R$ 2.259,21 a R$ 2.826,65 | 7,5% | R$ 169,44 |
| R$ 2.826,66 a R$ 3.751,05 | 15% | R$ 381,44 |
| R$ 3.751,06 a R$ 4.664,68 | 22,5% | R$ 662,77 |
| Acima de R$ 4.664,68 | 27,5% | R$ 896,00 |

> Base IRRF = Salário Bruto - INSS - Dependentes (R$ 189,59 por dependente)

| Regra | Descrição |
|---|---|
| RN-144 | O sistema deve permitir informar salário BRUTO e calcular descontos automaticamente |
| RN-145 | OU o sistema deve permitir informar salário LÍQUIDO diretamente (sem calcular) |
| RN-146 | Se informar bruto: exibir breakdown de descontos (INSS, IRRF, VT 6%, outros) |
| RN-147 | Descontos personalizados (plano saúde, farmácia, etc.) são cadastráveis pelo usuário |
| RN-148 | O cálculo de INSS é PROGRESSIVO (não é alíquota fixa sobre o total) |
| RN-149 | O cálculo de IRRF considera: Base = Bruto - INSS - Dependentes |
| RN-150 | Tabelas de INSS/IRRF devem ser atualizáveis (mudam todo ano) |
| RN-151 | O sistema deve informar que tabelas podem estar desatualizadas com disclaimer |

---

## 📈 Regras de Relatórios

| Regra | Descrição |
|---|---|
| RN-152 | Relatórios mostram dados de QUALQUER período (não só mês atual) |
| RN-153 | Comparativo sempre usa o período ANTERIOR como referência (maio vs abril) |
| RN-154 | Variação percentual: ((atual - anterior) / anterior) × 100 |
| RN-155 | Se período anterior = 0: não calcular variação (exibir "Sem dados anteriores") |
| RN-156 | Exportação PDF inclui: resumo, gráficos como imagem, lista de transações |
| RN-157 | Exportação CSV inclui: todas as transações com colunas (data, descrição, categoria, tipo, recurso, valor) |
| RN-158 | Relatórios NÃO incluem dados de grupos (são pessoais) |

---

## ⚙️ Regras Gerais do Sistema

| Regra | Descrição |
|---|---|
| RN-159 | Todos os valores monetários são armazenados com 2 casas decimais |
| RN-160 | Moeda padrão do sistema: BRL (Real Brasileiro) |
| RN-161 | Datas são armazenadas em UTC e exibidas no fuso do usuário |
| RN-162 | As receitas fixas aparecem no dia configurado de cada mês para o usuário confirmar o valor recebido (revisto em 30/12/2026) |
| RN-163 | Se o dia configurado não existe no mês (ex: dia 31 em fevereiro): gera no último dia do mês |
| RN-164 | Ao trocar de modo (ex: Estagiário → CLT): funcionalidades mudam mas dados NÃO são excluídos |
| RN-165 | Categorias padrão são criadas no registro da conta (Alimentação, Transporte, Lazer, Educação, Moradia, Saúde, Compras, Outros) |
| RN-166 | Categorias padrão não podem ser excluídas, apenas ocultas |
| RN-167 | Categorias personalizadas podem ser criadas, editadas e excluídas |
| RN-168 | Ao excluir categoria personalizada com transações vinculadas: mover transações para "Outros" |
| RN-188 | Nada é lançado, pago ou descontado sem confirmação do usuário, inclusive débito automático e assinaturas |
| RN-189 | O que o usuário apaga fica 30 dias na lixeira, fora de todos os totais, e pode voltar com os vínculos de antes |
| RN-190 | Simulações (E se?, combo, comparar investimentos) nunca gravam nada nas finanças |
| RN-191 | Aporte em meta, poupança ou investimento é transferência: não conta como gasto, e a retirada não conta como receita |
| RN-192 | Renda extra e Investimentos nascem desligados e são ligados em Configurações |
| RN-193 | O Pulso não indica onde investir; estimativas de imposto, férias, 13º e rescisão são identificadas como estimativa |
| RN-194 | Cotações e taxas vêm só de APIs gratuitas, consultadas pelo servidor, com cache e data da última leitura |
