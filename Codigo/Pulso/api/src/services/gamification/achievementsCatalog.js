/**
 * Catálogo das 76 conquistas (PULSO-TASK-257). O `criterio` é declarativo: `tipo` escolhe o
 * avaliador em `achievementEvaluator.js` e o resto são os parâmetros dele.
 * Os códigos PRIMEIRA_TRANSACAO, STREAK_7 e PRIMEIRA_META vêm do catálogo antigo e não mudam.
 */

const XP_POR_RARIDADE = { COMUM: 10, RARA: 25, EPICA: 50, LENDARIA: 100 };

const CATEGORIAS = [
    'PRIMEIROS_PASSOS',
    'CONSTANCIA',
    'REGISTRO',
    'ORCAMENTO',
    'METAS',
    'DIVIDAS',
    'ECONOMIA',
    'CONHECIMENTO',
    'DESAFIOS',
    'VIAGENS_GRUPOS',
    'ELOS',
];

const contagem = (fonte, min) => ({ tipo: 'CONTAGEM', fonte, min });
const mesAlgum = (regra, params = {}) => ({ tipo: 'MES_ALGUM', regra, ...params });
const mesesSeguidos = (regra, min) => ({ tipo: 'MESES_SEGUIDOS', regra, min });

// [codigo, nome, descricao, raridade, icone, criterio, xp opcional quando foge da raridade]
const POR_CATEGORIA = {
    PRIMEIROS_PASSOS: [
        ['PRIMEIRA_TRANSACAO', 'Primeiro passo', 'Registre a primeira transação', 'COMUM', 'Receipt', contagem('TRANSACOES', 1)],
        ['PRIMEIRA_RECEITA', 'Dinheiro entrando', 'Registre a primeira receita', 'COMUM', 'BanknoteArrowUp', contagem('RECEITAS', 1)],
        ['PRIMEIRA_CATEGORIA', 'Do meu jeito', 'Crie a primeira categoria personalizada', 'COMUM', 'Tags', contagem('CATEGORIAS_PROPRIAS', 1)],
        ['PRIMEIRO_ORCAMENTO', 'Planejador', 'Crie o primeiro orçamento', 'COMUM', 'PiggyBank', contagem('ORCAMENTOS', 1)],
        ['PRIMEIRA_META', 'Sonhador', 'Crie a primeira meta', 'COMUM', 'Target', contagem('METAS', 1)],
        ['PRIMEIRA_IMPORTACAO', 'Sem digitar', 'Importe o primeiro extrato', 'COMUM', 'FileUp', { tipo: 'EVENTO', evento: 'IMPORTACAO' }],
        ['PERFIL_COMPLETO', 'Cartão de visitas', 'Tenha foto de perfil e modo de uso definidos', 'COMUM', 'UserRoundCheck', { tipo: 'PERFIL_COMPLETO' }],
        ['PRIMEIRO_QUIZ', 'Curioso', 'Conclua o primeiro quiz', 'COMUM', 'Lightbulb', contagem('QUIZZES_CONCLUIDOS', 1)],
    ],
    CONSTANCIA: [
        ['STREAK_3', 'Esquentando', 'Chegue a um streak de 3 dias', 'COMUM', 'Flame', { tipo: 'STREAK', min: 3 }],
        ['STREAK_7', '7 dias seguidos', 'Chegue a um streak de 7 dias', 'RARA', 'Flame', { tipo: 'STREAK', min: 7 }],
        ['STREAK_14', 'Duas semanas firmes', 'Chegue a um streak de 14 dias', 'RARA', 'Flame', { tipo: 'STREAK', min: 14 }],
        ['STREAK_30', '30 dias seguidos', 'Chegue a um streak de 30 dias', 'EPICA', 'Flame', { tipo: 'STREAK', min: 30 }],
        ['STREAK_60', 'Hábito formado', 'Chegue a um streak de 60 dias', 'EPICA', 'Flame', { tipo: 'STREAK', min: 60 }],
        ['STREAK_90', '90 dias seguidos', 'Chegue a um streak de 90 dias', 'EPICA', 'Flame', { tipo: 'STREAK', min: 90 }, 75],
        ['STREAK_180', 'Meio ano de foco', 'Chegue a um streak de 180 dias', 'LENDARIA', 'Flame', { tipo: 'STREAK', min: 180 }],
        ['STREAK_365', 'Um ano inteiro', 'Chegue a um streak de 365 dias', 'LENDARIA', 'Crown', { tipo: 'STREAK', min: 365 }, 200],
        ['DIAS_ATIVOS_100', 'Centenário', 'Fique ativo em 100 dias (não precisam ser seguidos)', 'RARA', 'CalendarCheck', contagem('DIAS_ATIVOS', 100)],
        ['RECOMECO', 'Recomeço', 'Volte a um streak de 7 dias depois de perder um de 7 ou mais', 'RARA', 'RotateCcw', { tipo: 'RECOMECO', min: 7 }],
    ],
    REGISTRO: [
        ['TRANSACOES_10', 'Pegando o jeito', 'Registre 10 transações', 'COMUM', 'ListPlus', contagem('TRANSACOES', 10)],
        ['TRANSACOES_100', 'Centena', 'Registre 100 transações', 'RARA', 'ListChecks', contagem('TRANSACOES', 100)],
        ['TRANSACOES_500', 'Contador', 'Registre 500 transações', 'EPICA', 'Calculator', contagem('TRANSACOES', 500)],
        ['TRANSACOES_1000', 'Arquivista', 'Registre 1.000 transações', 'LENDARIA', 'Archive', contagem('TRANSACOES', 1000)],
        ['MES_SEM_FUROS', 'Mês sem furos', 'Fique ativo em todos os dias de um mês', 'EPICA', 'CalendarDays', mesAlgum('SEM_FUROS')],
        ['ETIQUETADOR', 'Etiquetador', 'Registre 20 transações com tag', 'COMUM', 'Tag', contagem('TRANSACOES_COM_TAG', 20)],
        ['CARTEIRA_COMPLETA', 'Carteira completa', 'Use Dinheiro, VA, VR e VT no mesmo mês', 'RARA', 'WalletCards', mesAlgum('CARTEIRA_COMPLETA')],
        ['PILOTO_AUTOMATICO', 'Piloto automático', 'Tenha 3 transações recorrentes', 'COMUM', 'Repeat', contagem('RECORRENTES', 3)],
    ],
    ORCAMENTO: [
        ['DENTRO_DO_PLANO', 'Dentro do plano', 'Feche um mês sem estourar nenhum orçamento', 'RARA', 'ShieldCheck', mesesSeguidos('ORCAMENTO_OK', 1)],
        ['DISCIPLINA', 'Disciplina', 'Feche 3 meses seguidos sem estourar orçamento', 'EPICA', 'ShieldCheck', mesesSeguidos('ORCAMENTO_OK', 3)],
        ['MESTRE_DO_ORCAMENTO', 'Mestre do orçamento', 'Feche 6 meses seguidos sem estourar orçamento', 'LENDARIA', 'Shield', mesesSeguidos('ORCAMENTO_OK', 6)],
        ['TUDO_SOB_CONTROLE', 'Tudo sob controle', 'Tenha orçamento em 5 categorias no mesmo mês', 'COMUM', 'LayoutGrid', { tipo: 'ORCAMENTOS_NO_MES', min: 5 }],
        ['SOBROU', 'Sobrou!', 'Feche um mês usando no máximo 80% do orçamento total', 'RARA', 'Sparkles', mesAlgum('SOBROU', { limite: 0.8 })],
        ['FREIO_DE_MAO', 'Freio de mão', 'Receba o alerta de 80% numa categoria e feche o mês abaixo do limite nela', 'RARA', 'Hand', mesAlgum('FREIO_DE_MAO')],
        ['CORTE_CERTEIRO', 'Corte certeiro', 'Gaste 20% menos numa categoria do que no mês anterior (base de R$ 100)', 'RARA', 'Scissors', mesAlgum('CORTE_CERTEIRO', { reducao: 0.2, base: 100 })],
        ['COMPRA_CONSCIENTE', 'Compra consciente', 'Marque o primeiro item do Planejamento de Compra como comprado', 'COMUM', 'ShoppingBag', contagem('COMPRAS_FEITAS', 1)],
    ],
    METAS: [
        ['META_CONCLUIDA', 'Primeira meta concluída', 'Conclua uma meta', 'RARA', 'Trophy', contagem('METAS_CONCLUIDAS', 1)],
        ['ESTRATEGISTA', 'Estrategista', 'Conclua 3 metas', 'EPICA', 'Trophy', contagem('METAS_CONCLUIDAS', 3)],
        ['REALIZADOR', 'Realizador', 'Conclua 10 metas', 'LENDARIA', 'Award', contagem('METAS_CONCLUIDAS', 10)],
        ['FORMIGUINHA', 'Formiguinha', 'Faça 10 aportes em metas', 'COMUM', 'Coins', contagem('APORTES', 10)],
        ['CONSTANTE', 'Constante', 'Aporte em metas 6 meses seguidos', 'EPICA', 'TrendingUp', mesesSeguidos('APORTE', 6)],
        ['ADIANTADO', 'Adiantado', 'Conclua uma meta antes do prazo', 'RARA', 'Timer', contagem('METAS_ADIANTADAS', 1)],
        ['VISAO_DE_FUTURO', 'Visão de futuro', 'Crie uma meta com prazo de 12 meses ou mais', 'COMUM', 'Telescope', contagem('METAS_LONGAS', 1)],
        ['SONHO_GRANDE', 'Sonho grande', 'Conclua uma meta de R$ 10.000 ou mais', 'LENDARIA', 'Gem', contagem('METAS_GRANDES_CONCLUIDAS', 1)],
    ],
    DIVIDAS: [
        ['ENCARANDO_DE_FRENTE', 'Encarando de frente', 'Registre a primeira dívida', 'COMUM', 'FileText', contagem('DIVIDAS', 1)],
        ['PESO_A_MENOS', 'Peso a menos', 'Quite uma dívida "eu devo"', 'RARA', 'Feather', contagem('DIVIDAS_EU_DEVO_QUITADAS', 1)],
        ['ZEROU_AS_DIVIDAS', 'Zerou as dívidas', 'Quite todas as dívidas "eu devo"', 'EPICA', 'BadgeCheck', { tipo: 'ZEROU_DIVIDAS' }],
        ['PONTUAL', 'Pontual', 'Quite 3 dívidas "eu devo" até o prazo de devolução', 'RARA', 'AlarmClockCheck', contagem('DIVIDAS_PONTUAIS', 3)],
        ['ACERTO_DE_CONTAS', 'Acerto de contas', 'Receba uma dívida "me devem"', 'COMUM', 'HandCoins', contagem('DIVIDAS_ME_DEVEM_QUITADAS', 1)],
        ['LIVRE', 'Livre', 'Fique 6 meses sem dívida "eu devo" em aberto depois de ter tido uma', 'LENDARIA', 'Bird', { tipo: 'LIVRE', meses: 6 }],
    ],
    ECONOMIA: [
        ['MES_POSITIVO', 'Primeiro mês positivo', 'Feche um mês com receitas maiores que as despesas', 'RARA', 'CircleDollarSign', mesesSeguidos('POSITIVO', 1)],
        ['TENDENCIA_DE_ALTA', 'Tendência de alta', 'Feche 3 meses seguidos no positivo', 'EPICA', 'TrendingUp', mesesSeguidos('POSITIVO', 3)],
        ['ANO_NO_AZUL', 'Ano no azul', 'Feche 12 meses seguidos no positivo', 'LENDARIA', 'Sun', mesesSeguidos('POSITIVO', 12), 200],
        ['POUPADOR', 'Poupador', 'Guarde 10% da receita num mês', 'RARA', 'PiggyBank', mesAlgum('POUPANCA_TAXA', { taxa: 0.1 })],
        ['POUPADOR_NATO', 'Poupador nato', 'Guarde 30% da receita num mês', 'EPICA', 'PiggyBank', mesAlgum('POUPANCA_TAXA', { taxa: 0.3 })],
        ['COLCHAO', 'Colchão', 'Tenha na Poupança 1 mês da sua despesa média', 'EPICA', 'BedDouble', { tipo: 'RESERVA', meses: 1 }],
        ['RESERVA_DE_EMERGENCIA', 'Reserva de emergência', 'Tenha na Poupança 6 meses da sua despesa média', 'LENDARIA', 'LifeBuoy', { tipo: 'RESERVA', meses: 6 }],
        ['MAIS_LEVE', 'Mais leve', 'Feche um mês gastando menos que no mês anterior', 'COMUM', 'TrendingDown', mesAlgum('MAIS_LEVE')],
    ],
    CONHECIMENTO: [
        ['ESTUDIOSO', 'Estudioso', 'Conclua 7 quizzes', 'COMUM', 'BookOpen', contagem('QUIZZES_CONCLUIDOS', 7)],
        ['ALUNO_DEDICADO', 'Aluno dedicado', 'Conclua 30 quizzes', 'RARA', 'GraduationCap', contagem('QUIZZES_CONCLUIDOS', 30)],
        ['PROFESSOR', 'Professor', 'Conclua 100 quizzes', 'EPICA', 'School', contagem('QUIZZES_CONCLUIDOS', 100)],
        ['GABARITOU', 'Gabaritou', 'Acerte as 7 perguntas de um quiz', 'RARA', 'CircleCheckBig', contagem('QUIZZES_PERFEITOS', 1)],
        ['GENIO_DAS_FINANCAS', 'Gênio das finanças', 'Gabarite 10 quizzes', 'LENDARIA', 'Brain', contagem('QUIZZES_PERFEITOS', 10)],
        ['MARATONA', 'Maratona', 'Conclua o quiz 7 dias seguidos', 'RARA', 'Zap', { tipo: 'MARATONA', dias: 7 }],
        ['CEM_ACERTOS', 'Cem acertos', 'Acerte 100 perguntas no total', 'RARA', 'Target', contagem('RESPOSTAS_CERTAS', 100)],
        ['ENCICLOPEDIA', 'Enciclopédia', 'Acerte ao menos uma pergunta de cada tema', 'EPICA', 'Library', { tipo: 'ENCICLOPEDIA' }],
    ],
    DESAFIOS: [
        ['DESAFIANTE', 'Desafiante', 'Conclua um desafio mensal', 'RARA', 'Swords', contagem('DESAFIOS_CONCLUIDOS', 1)],
        ['COMPETIDOR', 'Competidor', 'Conclua 3 desafios', 'EPICA', 'Medal', contagem('DESAFIOS_CONCLUIDOS', 3)],
        ['IMPARAVEL', 'Imparável', 'Conclua desafios 3 meses seguidos', 'EPICA', 'Rocket', mesesSeguidos('DESAFIO', 3)],
        ['CAMPEAO_DO_ANO', 'Campeão do ano', 'Conclua 12 desafios', 'LENDARIA', 'Crown', contagem('DESAFIOS_CONCLUIDOS', 12)],
        ['SEM_MEDO', 'Sem medo', 'Conclua um desafio difícil', 'EPICA', 'Mountain', contagem('DESAFIOS_DIFICEIS_CONCLUIDOS', 1)],
    ],
    VIAGENS_GRUPOS: [
        ['PRIMEIRA_VIAGEM', 'Primeira viagem planejada', 'Crie a primeira viagem', 'COMUM', 'Plane', contagem('VIAGENS', 1)],
        ['VIAJANTE_CONSCIENTE', 'Viajante consciente', 'Conclua a meta vinculada a uma viagem', 'RARA', 'Luggage', contagem('VIAGENS_COM_META_CONCLUIDA', 1)],
        ['CIDADAO_DO_MUNDO', 'Cidadão do mundo', 'Crie uma viagem em moeda diferente do real', 'RARA', 'Globe', contagem('VIAGENS_MOEDA_ESTRANGEIRA', 1)],
        ['EM_EQUIPE', 'Em equipe', 'Crie ou entre em um grupo', 'COMUM', 'Users', contagem('GRUPOS', 1)],
        ['CONTA_DIVIDIDA', 'Conta dividida', 'Crie a primeira divisão de despesas', 'COMUM', 'Split', contagem('DIVISOES', 1)],
    ],
    ELOS: [
        ['BRILHO_DOURADO', 'Brilho dourado', 'Alcance o elo Ouro', 'EPICA', 'Star', { tipo: 'ELO', tier: 'OURO' }],
        ['LENDA', 'Lenda', 'Alcance o elo Lendário', 'LENDARIA', 'Sparkles', { tipo: 'ELO', tier: 'LENDARIO' }, 200],
    ],
};

const CONQUISTAS = CATEGORIAS.flatMap((categoria, ci) =>
    POR_CATEGORIA[categoria].map(([codigo, nome, descricao, raridade, icone, criterio, xp], i) => ({
        codigo,
        nome,
        descricao,
        categoria,
        raridade,
        icone,
        criterio,
        recompensaXp: xp ?? XP_POR_RARIDADE[raridade],
        ordem: (ci + 1) * 100 + i,
    }))
);

module.exports = {
    XP_POR_RARIDADE,
    CATEGORIAS,
    CONQUISTAS,
};
