# 🎨 Protótipo do redesign

Protótipo navegável do Pulso, aprovado em 30/12/2026. **É a referência final do visual e do comportamento**: se um card e o protótipo discordarem, vale o protótipo.

## Como abrir

```bash
node Documentacao/05-Prototipos/Redesign/abrir.mjs
```

Abre em `http://localhost:5790`. Precisa só do Node, sem instalar nada. Na primeira tela dá para abrir o Pulso inteiro ou procurar uma tela.

## O que tem aqui

| Item | Para que serve |
|---|---|
| `telas/Pulso.dc.html` | O sistema inteiro, navegável, com menu, busca, claro e escuro |
| `telas/Celular.dc.html` | O mesmo, em tamanho de celular |
| `telas/Novos.dc.html` | Trabalho, Mercado, Fechar o mês, E se?, Lixeira, Renda extra e Investimentos |
| `telas/Componentes.dc.html` | As peças usadas em todas as telas |
| `telas/support.js` | Motor que roda as telas do protótipo; não vai para o produto |

As telas são só visual e exemplo: os dados são inventados e nada é gravado. Preços, taxas e cotações também são exemplos. O código do protótipo serve de consulta para medidas, cores, textos e desenhos; o produto é escrito em React, nos componentes do épico PULSO-EPIC-028.

Renda extra e Investimentos começam desligados: ligue em Configurações, "O que você usa".

## Regras que valem em todas as telas

- Nada é lançado ou descontado sozinho; a pessoa sempre confirma
- Toda janela tem capa desenhada
- Textos simples, sem termo técnico
- Módulo desligado não aparece no menu nem no Início

## Telas por módulo

### Entrada e primeiro acesso

Épico 001 e 027

- Entrar — `Entrar`, `EntrarEscuro`
- Entrar (celular) — `CelEntrar`
- Criar conta — `EnCriar`
- Confirma o email — `EnConfirma`
- Senha errada — `EnErro`
- Falta confirmar o email — `EnFalta`
- Esqueci a senha — `EnEsqueci`
- Link enviado — `EnLink`
- Senha nova — `EnNova`
- Senha trocada — `EnPronto`
- Criar conta (celular) — `CelCriar`
- Sessão acabou — `EnSessao`
- Entrevista, o que entra — `EnCom1`
- Entrevista, esse é o seu mês — `EnCom2`
- O primeiro dia — `EnCom3`
- Emails de segurança — `Emails`, `EmailsEscuro`
- Google, o aceite dos termos — `EnGoogle`
- O Google não deixou — `EnGerro`
- Link do email venceu — `EnVenc1`
- Link da senha venceu — `EnVenc2`
- Muitas tentativas — `EnLimite`
- Digitou o nome de usuário — `EnNome`
- O código das duas etapas — `EnCodigo`
- Clicou em Não fui eu — `EnNaofui`
- Segurança — `SgCfg`
- Só com o Google — `SgSoG`
- Ligar, conectar o app — `SgDu1`
- Ligar, conferir o código — `SgDu2`
- Os códigos reserva — `SgDu3`
- Definir senha — `SgDef`
- Destravar com a digital (celular) — `CelBio`
- Código das duas etapas (celular) — `CelCod`
- Emails da conta — `EmailsConta`, `EmailsContaEscuro`
- O que mudou, pra quem já usa — `EnComN`
- Entrevista (celular) — `CelEnt`

### Homepage e páginas abertas

Épico 007

- Termos — `Termos`, `TermosEscuro`
- Home — `Home`, `HomeEscuro`
- Home (celular) — `CelHome`
- Termos (celular) — `CelTermos`
- O formulário de contato — `Contato`, `ContatoEscuro`
- Prévia no Google e no WhatsApp — `Previa`, `PreviaEscuro`
- Mensagem enviada — `HmCtOk`
- Não deu pra mandar — `HmCtEr`
- 3 por hora — `HmCtLi`
- Convite da casa — `HmCv`
- Convite do grupo — `HmCv2`
- Convite vencido — `HmCv3`
- Cadastro com o perfil já marcado — `HmPf`
- Acordando o sistema — `HmSi`
- Voltou — `HmSi2`
- Fora do ar — `HmSi3`
- Sem internet — `HmSi4`
- Demonstração, sem criar conta — `HmDm`
- Convite (celular) — `CelHmCv`
- Acordando (celular) — `CelHmSi`
- Demonstração (celular) — `CelHmDm`
- Cadastro com perfil (celular) — `CelHmPf`

### Início

Épico 002

- Dashboard — `Carteira`, `CarteiraEscuro`
- A nota de saúde — `NotaSaude`, `NotaSaudeEscuro`
- Os primeiros passos — `PrimeiraVez`, `PrimeiraVezEscuro`
- Complete seu Pulso, as contas — `DbNovo`
- Os 4 passos prontos — `DbTopo`
- A nota aberta — `DbNota`
- Gasto sem categoria — `DbSemcat`
- O primeiro dia (celular) — `CelNovo`

### Transações e importação

Épico 003 e 002

- Transações — `Transacoes`, `TransacoesEscuro`
- Nova transação — `Janela`, `JanelaEscuro`
- Importar extrato — `Extrato`, `ExtratoEscuro`
- Categorias — `Categorias`, `CategoriasEscuro`
- Transações (celular) — `CelTransacoes`
- Decidir um lançamento — `JanelaT`, `JanelaTEscuro`
- O que se repete — `Repete`, `RepeteEscuro`
- Agendar e repetir — `TrRepetir`
- O que se repete — `TrRepete`
- Com conta atrasada — `TrAtras`
- Valor que muda — `TrQuanto`
- Só essa ou as próximas — `TrSerie`
- Lançou o salário à mão — `TrSal`
- Parece repetido — `TrDup`
- Me devolveram — `TrDev`
- Ajustar saldo — `TrAjuste`
- Várias de uma vez — `TrLote`
- Confere antes de entrar — `ImCon`
- Resumo e desfazer — `ImFim`
- Antes de ler o PDF — `ImIa`
- Importações feitas — `ImFei`

### Calendário e avisos

Épico 006

- Calendário — `Calendario`, `CalendarioEscuro`
- Notificações — `Notificacoes`, `NotificacoesEscuro`
- Calendário (celular) — `CelCalendario`
- Notificações (celular) — `CelNotificacoes`
- Emails das contas — `EmailsLemb`, `EmailsLembEscuro`
- Calendário, com conta atrasada — `ClTudo`
- Nova conta ou lembrete — `ClNova`
- Abrir uma conta — `ClOpc`
- Abrir uma atrasada — `ClAtr`
- Paguei atrasado, multa e juros — `ClMul`
- Achei uma parecida — `ClPar`
- Débito automático, você confirma — `ClDeb`
- Só essa ou as próximas — `ClEsc`
- Apagou no Google — `ClGoo`
- Os avisos — `ClCfg`
- Calendário (celular) — `CelClTudo`
- Nova conta (celular) — `CelClNova`
- Abrir uma conta (celular) — `CelClOpc`
- Paguei atrasado (celular) — `CelClPaga`
- O ano inteiro — `ClAno`
- E se eu mudar algo? — `ClSe`
- Anotar um gasto no dia — `ClLa`
- Conta que não apareceu — `ClHb`
- Feriado e dia sem gastar — `ClFr`
- E se eu mudar algo? (celular) — `CelClSe`

### Orçamento

Épico 009

- Orçamento — `Orcamento`, `OrcamentoEscuro`
- Ajustar limites — `Limites`, `LimitesEscuro`
- Orçamento (celular) — `CelOrcamento`
- Dia 12, com aviso de ritmo — `OrMeio`
- Dia 1, dezembro fechou — `OrVira`
- Fechar dezembro e arrumar janeiro — `OrFe`
- Deixar janeiro pronto antes — `OrFe0`
- Mover limite, só nesse mês — `OrMv`
- Posso comprar isso? — `OrPc`
- Começar pelo 50/30/20 — `Or50`
- Teto do mês — `OrTe`
- Avisos do orçamento — `OrAv`
- Quanto resta, na hora de lançar — `OrTr`
- Aviso de ritmo (celular) — `CelOrM`
- Arrumar janeiro (celular) — `CelOrF`
- Posso comprar? (celular) — `CelOrP`
- Mover limite (celular) — `CelOrV`

### Metas

Épico 004

- Metas — `Metas`, `MetasEscuro`
- Guardar dinheiro — `Guardar`, `GuardarEscuro`
- Nova meta — `NovaMeta`, `NovaMetaEscuro`
- Meta completa — `MetaCompleta`, `MetaCompletaEscuro`
- Metas (celular) — `CelMetas`
- Desenhos pra meta — `DsMeta`
- Distribuir nas metas — `Distribui`, `DistribuiEscuro`
- Virou o mês, sobrou — `MtVirada`
- Meta pronta pra usar — `MtPronta`
- Usar o dinheiro — `MtUsar`
- Tirar, com motivo — `MtTirar`
- Distribuir nas metas — `MtDistr`
- Dar um jeito na atrasada — `MtJeito`
- Excluir com dinheiro dentro — `MtExcl`
- Metade do caminho — `MtMarco`
- Rendeu — `MtRende`

### Planejar compra

Épico 010

- Planejar compra — `Compras`, `ComprasEscuro`
- Planejar compra (celular) — `CelCompras`
- Desenhos pra compra — `DsCompra`
- Um desejo por dentro — `CpDet`
- Comprei usando a meta — `CpMeta`
- Comprei no cartão — `CpCom`
- Dinheiro extra — `CpExt`
- Depois de comprar — `CpTem`
- Um desejo por dentro (celular) — `CelCpD`
- Comprei (celular) — `CelCpC`

### Viagens

Épico 005

- Viagens e moedas — `Viagens`, `ViagensEscuro`
- Viagens (celular) — `CelViagens`
- Desenhos pra viagem — `DsViagem`
- As janelas da viagem — `JanelaV`, `JanelaVEscuro`
- Planejando, com pago e guardado — `VgResumo`
- Viajando, quanto dá pra gastar hoje — `VgLa`
- Já fui, o resumo final — `VgFim`
- Gastos, com passagem paga pela meta — `VgPago`
- Voos com preço de agora — `VgVoos`
- Passagem comprada, e ônibus e trem — `VgOnibus`
- Procurando o preço — `VgBusca`
- Os sites não responderam — `VgLimite`
- Quem vende — `VgVende`
- Comprei, como pagou — `VgPaga`
- Achei por — `VgAchei`
- Gasto na moeda de lá — `VgGasto`
- Comprei moeda — `VgMoeda`
- Aviso de câmbio — `VgAlvo`
- Lembrete que vai pro Calendário — `VgLembra`
- Copiar viagem — `VgCopia`
- Nova transação, gasto de viagem — `VgTrans`
- Viagem, planejando (celular) — `CelVgResumo`
- Passagens (celular) — `CelVgVoos`
- Gastos (celular) — `CelVgGastos`

### Dividir despesas

Épico 011

- Dividir despesas — `Divisao`, `DivisaoEscuro`
- Dividir despesas (celular) — `CelDivisao`
- A página da pessoa — `DvJu`
- Rachar rápido — `DvN`
- Dividir em partes — `DvM`
- Por item, com serviço — `DvI`
- Pagou a mais, vira crédito — `DvX`
- Acertar com uma pessoa — `DvA`
- Recebi, ou deixar pra lá — `DvR`
- Cobrar com Pix — `DvC`
- Perdoar — `DvP`
- Acertar com todo mundo — `DvT`
- Pessoas e turmas — `DvG`
- A página da pessoa (celular) — `CelDvJ`
- Rachar rápido (celular) — `CelDvN`
- Por item (celular) — `CelDvI`

### Dívidas

Épico 012

- Dívidas — `Dividas`, `DividasEscuro`
- Dívidas (celular) — `CelDividas`
- Dívidas, banco — `DdBan`
- Dívida em partes — `DdDet`
- Combinou outra data — `DdDat`
- Pagou de outro jeito — `DdOut`
- Emprestar, com aviso — `DdNov`
- Emprestei o cartão — `DdCar`
- Nova dívida de banco — `DdBn`
- Coisas emprestadas — `DdCoi`
- Apagar uma quitada — `DdApa`
- Banco (celular) — `CelDdB`
- Dívida em partes (celular) — `CelDdD`

### Grupos

Épico 008

- Grupos — `Grupos`, `GruposEscuro`
- Grupos (celular) — `CelGrupos`
- Desenhos pra grupo — `DsGrupo`
- Dinheiro, com o que espera você — `GpDin`
- Viagem, planejando — `GpVia`
- Viagem, no dia 3 — `GpV1`
- Viagem, o acerto — `GpV2`
- Grupo arquivado — `GpArq`
- Meta, e onde o dinheiro fica — `GpMt`
- Corrigir o que você colocou — `GpAd`
- O valor de outra pessoa — `GpAdO`
- Excluir meta com dinheiro — `GpXm`
- Como dividem — `GpPw`
- Anotar gasto — `GpGi`
- Resumo pra mandar — `GpRz`
- Puxar uma viagem — `GpVk`
- Convidar — `GpCv`
- Pessoas — `GpPs`
- Avisos do grupo — `GpAv`
- Tudo o que rolou — `GpHs`
- Sair do grupo — `GpSr`
- Entrar com código — `GpEn`
- Dinheiro (celular) — `CelGpD`
- Viagem (celular) — `CelGpV`
- O acerto (celular) — `CelGpA`
- Anotar gasto (celular) — `CelGpG`
- Sair do grupo (celular) — `CelGpS`

### Cartões

Épico 022

- Cartões — `Cartoes`, `CartoesEscuro`
- Fatura — `CtFatura`, `CtFaturaEscuro`
- Planejamento — `CtPlano`, `CtPlanoEscuro`
- Novo cartão — `CtNovo`
- Nova compra parcelada e dividida — `CtCompra`
- Pagar só uma parte — `CtPagar`
- Conferir com o banco — `CtConferir`
- Nenhum cartão — `CtVazio`
- Fatura vazia — `CtFvazia`
- Limite quase cheio — `CtCheio`
- Limite estourado — `CtEstourado`
- Fatura atrasada — `CtAtrasada`
- Valores escondidos — `CtOculto`
- Cartões (celular) — `CelCartoes`
- Fatura (celular) — `CelCtFatura`
- Planejamento (celular) — `CelCtPlano`
- Nova compra (celular) — `CelCtCompra`
- Pagar fatura (celular) — `CelCtPagar`
- Nenhum cartão (celular) — `CelCtVazio`

### Veículos

Épico 023

- Veículos — `Veiculos`, `VeiculosEscuro`
- Quanto custa de verdade — `VeCustos`, `VeCustosEscuro`
- Quanto vale na FIPE — `VeValor`, `VeValorEscuro`
- Abastecimentos — `VeUso`, `VeUsoEscuro`
- Manutenção e documentos — `VeManut`, `VeManutEscuro`
- Ficha e comprar de novo — `VeFicha`, `VeFichaEscuro`
- Comparar — `VeComp`, `VeCompEscuro`
- Simular troca — `VeTroca`, `VeTrocaEscuro`
- Vale a pena ter carro? — `VeVale`, `VeValeEscuro`
- Novo veículo — `VeNovo`
- Novo veículo, os custos — `VeNovo2`
- Abasteci — `VeGasto`
- Fiz uma manutenção — `VeFiz`
- Atualizar quilometragem — `VeKm`
- Vendi — `VeVender`
- Cartão de emergência — `VeSos`
- Comprar de novo — `VeCompra`
- Nenhum veículo — `VeVazio`
- Sem histórico ainda — `VeSemh`
- FIPE fora do ar — `VeFora`
- Cadastro com a FIPE fora — `VeForaN`
- Manutenção atrasada — `VeAtras`
- Veículo vendido — `VeVend`
- A moto, com financiamento — `VeMoto`
- Valores escondidos — `VeOculto`
- Garagem (celular) — `CelVeiculos`
- Custos (celular) — `CelVeDet`
- Quanto vale (celular) — `CelVeValor`
- Abastecimentos (celular) — `CelVeUso`
- Manutenção (celular) — `CelVeManut`
- Ficha (celular) — `CelVeFicha`
- Comparar (celular) — `CelVeComp`
- Simular troca (celular) — `CelVeTroca`
- Vale a pena? (celular) — `CelVeVale`
- Novo veículo (celular) — `CelVeNovo`
- Abasteci (celular) — `CelVeGasto`
- Emergência (celular) — `CelVeSos`
- Buscar veículo — `VeBusca`
- Buscar veículo, ano, km e preço — `VeBusca2`
- Buscar veículo (celular) — `CelVeBusca`
- Colocar telefone — `VeSos2`

### Casa

Épico 024

- Início (celular) — `CelCasa`
- Casa — `Casa`, `CasaEscuro`
- Gastos — `CaGastos`, `CaGastosEscuro`
- Contas fixas — `CaFixas`, `CaFixasEscuro`
- Acerto — `CaAcerto`, `CaAcertoEscuro`
- Resumo — `CaResumo`, `CaResumoEscuro`
- Caixinha e metas — `CaCaixa`, `CaCaixaEscuro`
- Pessoas — `CaGente`, `CaGenteEscuro`
- Ajustes — `CaAjuste`, `CaAjusteEscuro`
- O seu exemplo, num casal — `CaCasal`
- O acerto do seu exemplo — `CaCasalA`
- Família com caixinha — `CaMae`
- Dependente e mesada — `CaMaeG`
- Novo espaço, o tipo — `CaCriar`
- Novo espaço, o jeito de organizar — `CaCriar2`
- Novo espaço, as pessoas — `CaCriar3`
- Novo gasto da casa — `CaGasto`
- Um gasto por dentro — `CaDet`
- Gasto contestado — `CaCont`
- Fechar o mês — `CaFechar`
- Pagar o acerto — `CaPix`
- Chamar alguém — `CaChamar`
- Colocar na caixinha — `CaPoe`
- Sair da casa — `CaSair`
- Nenhum espaço — `CaVazio`
- Só você na casa — `CaSo`
- Sem lançamentos — `CaSemg`
- Quem não administra — `CaMembro`
- Acerto pendente — `CaFechado`
- Tudo pago — `CaQuite`
- Valores escondidos — `CaOculto`
- Ligar e desligar módulos — `CaModulos`
- Gastos (celular) — `CelCa1`
- Contas fixas (celular) — `CelCa2`
- Acerto (celular) — `CelCa3`
- Resumo (celular) — `CelCa4`
- Caixinha e metas (celular) — `CelCa5`
- Pessoas (celular) — `CelCa6`
- Ajustes (celular) — `CelCa7`
- Novo espaço (celular) — `CelCaCriar`
- Novo gasto (celular) — `CelCaGasto`
- Pagar o acerto (celular) — `CelCaPix`
- Família (celular) — `CelCaMae`
- Repasse a quem paga — `CaRepasse`

### Vale Transporte

Épico 025

- Vale Transporte — `ValeTransporte`, `ValeTransporteEscuro`
- Vale Transporte (celular) — `CelValeTransporte`
- As janelas do vale transporte — `JanelaVt`, `JanelaVtEscuro`
- Na sexta, a pergunta — `VtSexta`
- Sem rotina, home office — `VtCasa`
- Quando sobra, dá pra vender — `VtSobra`
- CLT, seu vale compensa? — `VtClt`
- Minha rotina — `VtRot`
- Confirmar a semana — `VtSem`
- Usei passagem — `VtUso`
- Venda, aviso antes pra CLT — `VtVenC`
- Venda fiado — `VtFia`
- A passagem mudou — `VtTar`
- Acertar saldo — `VtAju`
- Confirmar a semana (celular) — `CelVtSem`
- Minha rotina (celular) — `CelVtRot`

### Insights e Assistente

Épico 013 e 015

- Insights — `Insights`, `InsightsEscuro`
- Assistente — `Assistente`, `AssistenteEscuro`
- Insights (celular) — `CelInsights`
- Assistente (celular) — `CelAssistente`
- A conversa do Pulsinho — `Papo`, `PapoEscuro`
- Por que esse numero — `PorQue`, `PorQueEscuro`
- A retrospectiva — `Retro`, `RetroEscuro`
- Insights, com alguns escondidos — `AsEsc`
- Pergunta de um período — `AsPer`
- Mudar e apagar — `AsCor`
- Criar meta e o que se repete — `AsCria`
- E se eu cortar? — `AsCorte`
- Guardar um recado e valor estranho — `AsMem`
- Falando — `AsVoz`
- Conferindo o que falou — `AsVoz2`
- O que eu lembro — `AsLem`
- Sem inteligência artificial — `AsSem`
- Por quê? — `AsPq`
- Nova transação, valor fora do normal — `AsFora`
- Seu 2026, Abertura — `AsR0`
- Seu 2026, O que passou por você — `AsR1`
- Seu 2026, O que te alimentou — `AsR2`
- Seu 2026, O ano do vale — `AsR3`
- Seu 2026, A compra do ano — `AsR4`
- Seu 2026, O que sobrou — `AsR5`
- Seu 2026, Sua nota — `AsR6`
- Seu 2026, Seu jeito — `AsR7`
- Assistente, um período (celular) — `CelAsPer`
- Assistente, mudar e apagar (celular) — `CelAsCor`
- Por quê? (celular) — `CelAsPq`
- Seu 2026, Pra compartilhar — `AsR8`

### Relatórios

Épico 018

- Relatórios — `Relatorios`, `RelatoriosEscuro`
- Escolher período — `Periodo`, `PeriodoEscuro`
- Relatórios (celular) — `CelRelatorios`
- Só Alimentação e Lazer, no VR e no cartão — `RlFil`
- As datas que você quiser — `RlLivre`
- Clicou no gráfico, viu os gastos — `RlLista`
- Imposto de Renda — `RlIr`
- Exportar — `RlExp`
- Relatórios com filtro (celular) — `CelRlFil`
- Os gastos de um gráfico (celular) — `CelRlLista`
- Imposto de Renda (celular) — `CelRlIr`

### Gamificação

Épico 019

- Gamificação — `Gamificacao`, `GamificacaoEscuro`
- Gamificação (celular) — `CelGamificacao`
- As 76 conquistas — `GmConq`
- Desafios e ranking ligado — `GmDes`
- Ranking começa desligado — `GmDes0`
- Coleção, molduras e trilha — `GmCol`
- Sequência em pausa — `GmPausa`
- E ontem, gastou? — `GmOntem`
- Hoje em branco — `GmBranco`
- Usei um protetor — `GmProt`
- Escolher o desafio — `GmJd`
- Pausar — `GmJp`
- Ligar e desligar fica só aqui — `GmJa`
- Desafiar alguém — `GmJn`
- Extrato de XP — `GmJx`
- Pulou demais no quiz — `GmQp`
- Treinar as que errou — `GmQt`
- Gamificação (celular) — `CelGmHoje`
- Conquistas (celular) — `CelGmConq`
- Desafios (celular) — `CelGmDes`
- Coleção (celular) — `CelGmCol`
- Escolher o desafio (celular) — `CelGmJd`
- Extrato de XP (celular) — `CelGmJx`

### Perfil e Configurações

Épico 021

- Perfil — `Perfil`, `PerfilEscuro`
- Configurações — `Configuracoes`, `ConfiguracoesEscuro`
- Confirmar exclusão — `Excluir`, `ExcluirEscuro`
- Escolher foto — `Foto`, `FotoEscuro`
- Perfil (celular) — `CelPerfil`
- Configurações (celular) — `CelConfiguracoes`
- A janela da conta — `Conta`, `ContaEscuro`

### Componentes e estados

Épico 028

- Componentes — `Componentes`, `ComponentesEscuro`
- Carregando — `Carregando`, `CarregandoEscuro`
- Sem internet, erro e vazio — `Estados`, `EstadosEscuro`
- Pulso no celular — `Celular`
- Menu aberto (celular) — `CelMenu`
