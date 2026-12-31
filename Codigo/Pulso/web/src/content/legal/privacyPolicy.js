export const privacyPolicySections = [
  {
    id: 'parte-1',
    title: 'Quem somos',
    resumo: 'A gente segue a LGPD, a lei brasileira de proteção de dados.',
    content: `O Pulso é uma aplicação de gestão financeira pessoal. Esta Política de Privacidade descreve como coletamos, usamos, armazenamos e protegemos seus dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (LGPD — Lei nº 13.709/2018).`,
  },
  {
    id: 'parte-2',
    title: 'Dados que coletamos',
    resumo: 'Seu cadastro, o que você anota, como usa o app e o que vier do Google, se você ligar.',
    content: `Coletamos: (a) dados de cadastro — nome, email, senha (armazenada apenas em formato hash), foto de perfil quando fornecida; (b) dados financeiros inseridos por você — transações, categorias, tags, metas, viagens, lembretes, configurações salariais e preferências; (c) dados de uso — logs de acesso, interações com funcionalidades e preferências de tema; (d) dados de integrações opcionais — identificadores OAuth do Google, eventos de calendário quando você autorizar sincronização; (e) dados de comunicação — emails transacionais de verificação e recuperação de senha.`,
  },
  {
    id: 'parte-3',
    title: 'Finalidades do tratamento',
    resumo: 'Pra sua conta funcionar, mandar emails importantes e montar seus relatórios.',
    content: `Utilizamos seus dados para: criar e autenticar sua conta; prestar as funcionalidades financeiras do Pulso; enviar comunicações essenciais (verificação de email, reset de senha); gerar relatórios, insights e respostas do chatbot com base exclusivamente nos seus dados financeiros; operar gamificação; melhorar segurança, desempenho e experiência do produto; cumprir obrigações legais.`,
  },
  {
    id: 'parte-4',
    title: 'Bases legais (LGPD)',
    resumo: 'Cada uso dos seus dados tem um motivo previsto na lei.',
    content: `O tratamento ocorre com fundamento em: execução de contrato (prestação do serviço); cumprimento de obrigação legal; legítimo interesse (segurança, prevenção a fraudes e melhoria do produto, respeitados seus direitos); e consentimento, quando exigido — por exemplo, para integrações opcionais com Google Calendar ou uso de cookies não essenciais, quando aplicável.`,
  },
  {
    id: 'parte-5',
    title: 'Compartilhamento de dados',
    resumo: 'Não vendemos seus dados. Só quem faz o Pulso funcionar recebe o necessário.',
    content: `Não vendemos seus dados pessoais. Podemos compartilhar informações apenas com: provedores de infraestrutura (hospedagem em nuvem, banco de dados); serviços de email transacional; provedores de autenticação Google, quando você optar por login social; APIs de cotação de moedas para funcionalidades de viagem; serviços de IA (Google Gemini) exclusivamente para gerar insights e respostas do chatbot contextualizadas aos seus dados financeiros. Esses parceiros são contratualmente obrigados a proteger seus dados.`,
  },
  {
    id: 'parte-6',
    title: 'Armazenamento e segurança',
    resumo: 'Tudo viaja protegido e sua senha fica embaralhada. Nem a gente consegue ler.',
    content: `Seus dados são armazenados em servidores seguros com criptografia em trânsito (HTTPS). Senhas são protegidas com hash bcrypt. Tokens de sessão e verificação possuem expiração definida. Adotamos controles de acesso, monitoramento e boas práticas de desenvolvimento seguro. Nenhum sistema é 100% invulnerável; recomendamos o uso de senha forte e única.`,
  },
  {
    id: 'parte-7',
    title: 'Retenção',
    resumo: 'Fica guardado enquanto sua conta existir, ou pelo tempo que a lei pedir.',
    content: `Mantemos seus dados enquanto sua conta estiver ativa ou enquanto necessário para cumprir finalidades descritas nesta política. Após encerramento da conta, dados podem ser retidos pelo período exigido por lei ou para resolução de disputas, sendo eliminados ou anonimizados quando não houver mais base legal para conservação.`,
  },
  {
    id: 'parte-8',
    title: 'Seus direitos',
    resumo: 'Você pode ver, corrigir, levar embora ou apagar seus dados.',
    content: `Nos termos da LGPD, você pode solicitar: confirmação da existência de tratamento; acesso aos dados; correção de dados incompletos ou desatualizados; anonimização, bloqueio ou eliminação de dados desnecessários; portabilidade; informação sobre compartilhamentos; revogação de consentimento; e oposição a tratamentos realizados com base em legítimo interesse, quando aplicável. Solicitações podem ser feitas pelos canais de contato disponíveis na plataforma.`,
  },
  {
    id: 'parte-9',
    title: 'Cookies e armazenamento local',
    resumo: 'Guardamos no navegador seu tema e seu login. Nada de rastrear pra anúncio.',
    content: `Utilizamos armazenamento local do navegador para manter preferências (como tema claro/escuro) e tokens de autenticação necessários ao funcionamento da aplicação. Não utilizamos cookies de rastreamento publicitário.`,
  },
  {
    id: 'parte-10',
    title: 'Menores de idade',
    resumo: 'O Pulso é pra maiores de 18.',
    content: `O Pulso não se destina a menores de 18 anos. Se identificarmos cadastro indevido, a conta poderá ser encerrada e os dados eliminados conforme aplicável.`,
  },
  {
    id: 'parte-11',
    title: 'Alterações desta Política',
    resumo: 'Mudou algo importante, você fica sabendo.',
    content: `Esta Política de Privacidade pode ser atualizada periodicamente. A data da última revisão será indicada no topo do documento. Alterações relevantes serão comunicadas por meio da plataforma ou email cadastrado.`,
  },
  {
    id: 'parte-12',
    title: 'Contato',
    resumo: 'Fala com a gente pelo email de suporte ou pelas configurações da conta.',
    content: `Para exercer seus direitos ou esclarecer dúvidas sobre privacidade, entre em contato pelo email de suporte informado na plataforma ou pelo canal indicado nas configurações da sua conta.`,
  },
]

export const privacyPolicyMeta = {
  title: 'Privacidade',
  updatedAt: '31 de maio de 2026',
  intro: 'O que a gente guarda, pra quê, e como você manda nisso.',
  relatedLink: { label: 'Termos de Uso', href: '/termos' },
}
