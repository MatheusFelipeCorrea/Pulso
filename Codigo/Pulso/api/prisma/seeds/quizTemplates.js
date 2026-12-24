/**
 * Modelos de pergunta com os dados do usuário (PULSO-TASK-260). Cada modelo recebe o perfil de
 * `perfilQuizService.montarPerfil` e devolve `{ vars, resposta, formato, unidade? }`, ou `null`
 * quando o usuário não tem os dados que o modelo precisa. `{nome}` no texto vira `vars.nome`;
 * `{resposta}` vira a resposta formatada. As alternativas erradas saem de `gerarAlternativas`.
 */

const MESES = [
    'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
    'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

const arred = (v) => Math.round(Number(v) * 100) / 100;

const moeda = (v) =>
    `R$ ${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** `unidade` é `[singular, plural]`. */
const formatar = (valor, formato, unidade = null) => {
    if (formato === 'moeda') return moeda(valor);
    if (formato === 'percentual') return `${valor}%`;
    return unidade ? `${valor} ${valor === 1 ? unidade[0] : unidade[1]}` : String(valor);
};

const nomeDoMes = (chave) => MESES[Number(String(chave).slice(5, 7)) - 1] ?? '';

const VARIACOES = {
    moeda: [0.5, 0.75, 0.8, 1.2, 1.25, 1.5, 2, 0.9, 1.1, 0.6],
    percentual: [-20, -10, -5, 5, 10, 15, 20, -15],
    inteiro: [-2, -1, 1, 2, 3, 4],
};

/** 3 erradas plausíveis e distintas da certa, embaralhadas junto com ela pelo `rng`. */
const gerarAlternativas = (resposta, formato, rng, unidade = null) => {
    const inteira = formato !== 'moeda' || Number.isInteger(resposta);
    const candidatas = VARIACOES[formato].map((v) => {
        if (formato === 'moeda') return inteira ? Math.round(resposta * v) : arred(resposta * v);
        return resposta + v;
    });
    const tetoPercentual = Math.max(100, resposta + 20);
    const validas = [...new Set(candidatas)].filter(
        (v) => v > 0 && v !== resposta && (formato !== 'percentual' || v <= tetoPercentual)
    );
    const erradas = [];
    while (erradas.length < 3 && validas.length) {
        erradas.push(validas.splice(Math.floor(rng() * validas.length), 1)[0]);
    }
    for (let extra = 1; erradas.length < 3; extra += 1) {
        const v = formato === 'moeda' ? arred(resposta + extra * 10) : resposta + 4 + extra;
        if (!erradas.includes(v) && v !== resposta) erradas.push(v);
    }

    const valores = [resposta, ...erradas];
    for (let i = valores.length - 1; i > 0; i -= 1) {
        const j = Math.floor(rng() * (i + 1));
        [valores[i], valores[j]] = [valores[j], valores[i]];
    }
    return {
        alternativas: valores.map((v) => formatar(v, formato, unidade)),
        indiceCorreto: valores.indexOf(resposta),
    };
};

const categoria = (p, i = 0) => p.categorias?.[i] ?? null;
const mes = (p) => nomeDoMes(p.mesAnterior);

const MODELOS = [
    {
        codigo: 'M_CORTE_20',
        tema: 'ORCAMENTO',
        dificuldade: 1,
        enunciado: 'Em {mes} você gastou {valor} com {categoria}. Se cortar 20%, quanto economiza por mês?',
        explicacao: '20% de {valor} é {resposta}. Cortes pequenos na categoria que mais pesa costumam render mais que cortar tudo um pouco.',
        montar: (p) => {
            const c = categoria(p);
            if (!c) return null;
            return { vars: { mes: mes(p), valor: moeda(c.valor), categoria: c.nome }, resposta: arred(c.valor * 0.2), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_CORTE_20_ANO',
        tema: 'ORCAMENTO',
        dificuldade: 2,
        enunciado: 'Você gastou {valor} com {categoria} em {mes}. Cortando 20% todo mês, quanto sobra em um ano?',
        explicacao: '20% de {valor} vezes 12 meses dá {resposta}. Visto no ano, o corte fica bem mais motivador.',
        montar: (p) => {
            const c = categoria(p);
            if (!c) return null;
            return { vars: { mes: mes(p), valor: moeda(c.valor), categoria: c.nome }, resposta: arred(c.valor * 0.2 * 12), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_CORTE_10_SEGUNDA',
        tema: 'ORCAMENTO',
        dificuldade: 1,
        enunciado: '{categoria} foi sua segunda maior despesa em {mes}: {valor}. Quanto é 10% disso?',
        explicacao: '10% de {valor} é {resposta}. Às vezes cortar um pouco em duas categorias é mais fácil que cortar muito em uma.',
        montar: (p) => {
            const c = categoria(p, 1);
            if (!c) return null;
            return { vars: { mes: mes(p), valor: moeda(c.valor), categoria: c.nome }, resposta: arred(c.valor * 0.1), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_PESO_CATEGORIA',
        tema: 'ORCAMENTO',
        dificuldade: 2,
        enunciado: 'Em {mes} você gastou {total} no total e {valor} com {categoria}. Quanto {categoria} pesou nas despesas?',
        explicacao: '{valor} ÷ {total} ≈ {resposta}. Saber o peso de cada categoria mostra onde um corte faz mais diferença.',
        montar: (p) => {
            const c = categoria(p);
            if (!c || !(p.despesas > 0)) return null;
            return {
                vars: { mes: mes(p), valor: moeda(c.valor), categoria: c.nome, total: moeda(p.despesas) },
                resposta: Math.max(1, Math.round((c.valor / p.despesas) * 100)),
                formato: 'percentual',
            };
        },
    },
    {
        codigo: 'M_TAXA_POUPANCA',
        tema: 'ORCAMENTO',
        dificuldade: 3,
        enunciado: 'Em {mes} entraram {receitas} e saíram {despesas}. Qual foi sua taxa de poupança?',
        explicacao: '({receitas} − {despesas}) ÷ {receitas} ≈ {resposta}. A regra 50-30-20 sugere mirar em 20%.',
        montar: (p) => {
            if (!(p.receitas > 0) || !(p.receitas > p.despesas)) return null;
            return {
                vars: { mes: mes(p), receitas: moeda(p.receitas), despesas: moeda(p.despesas) },
                resposta: Math.max(1, Math.round(((p.receitas - p.despesas) / p.receitas) * 100)),
                formato: 'percentual',
            };
        },
    },
    {
        codigo: 'M_SOBRA_MES',
        tema: 'ORCAMENTO',
        dificuldade: 1,
        enunciado: 'Em {mes} você recebeu {receitas} e gastou {despesas}. Quanto sobrou?',
        explicacao: '{receitas} − {despesas} = {resposta}. Dar um destino para a sobra (meta, reserva) evita que ela suma.',
        montar: (p) => {
            if (!(p.receitas > p.despesas) || !(p.despesas > 0)) return null;
            return { vars: { mes: mes(p), receitas: moeda(p.receitas), despesas: moeda(p.despesas) }, resposta: arred(p.receitas - p.despesas), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_META_POR_MES',
        tema: 'METAS',
        dificuldade: 1,
        enunciado: "Sua meta '{meta}' precisa de {falta} em {meses} meses. Quanto guardar por mês?",
        explicacao: '{falta} ÷ {meses} meses ≈ {resposta} por mês. Agendar esse aporte no dia do pagamento ajuda a cumprir.',
        montar: (p) => {
            const m = p.metas?.find((x) => x.falta > 0 && x.meses >= 2);
            if (!m) return null;
            return { vars: { meta: m.nome, falta: moeda(m.falta), meses: m.meses }, resposta: arred(m.falta / m.meses), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_META_APORTE_EXTRA',
        tema: 'METAS',
        dificuldade: 3,
        enunciado: "Faltam {falta} para '{meta}'. Guardando {aporte} por mês, em quantos meses você chega lá?",
        explicacao: '{falta} ÷ {aporte} = {resposta} (arredondando para cima). Mais aporte por mês, menos meses de espera.',
        montar: (p) => {
            const m = p.metas?.find((x) => x.falta >= 300);
            if (!m) return null;
            const aporte = Math.max(50, Math.round(m.falta / 6 / 50) * 50);
            return {
                vars: { meta: m.nome, falta: moeda(m.falta), aporte: moeda(aporte) },
                resposta: Math.ceil(m.falta / aporte),
                formato: 'inteiro',
                unidade: ['mês', 'meses'],
            };
        },
    },
    {
        codigo: 'M_META_PROGRESSO',
        tema: 'METAS',
        dificuldade: 2,
        enunciado: "A meta '{meta}' tem {atual} de {alvo}. Quantos por cento você já juntou?",
        explicacao: '{atual} ÷ {alvo} ≈ {resposta}. Acompanhar o progresso em porcentagem ajuda a manter o ritmo.',
        montar: (p) => {
            const m = p.metas?.find((x) => x.atual > 0 && x.atual < x.alvo);
            if (!m) return null;
            return {
                vars: { meta: m.nome, atual: moeda(m.atual), alvo: moeda(m.alvo) },
                resposta: Math.max(1, Math.round((m.atual / m.alvo) * 100)),
                formato: 'percentual',
            };
        },
    },
    {
        codigo: 'M_DIVIDA_PARCELAS',
        tema: 'DIVIDAS_JUROS',
        dificuldade: 2,
        enunciado: 'Você ainda deve {saldo} para {pessoa}. Pagando {parcela} por mês, em quantos meses quita?',
        explicacao: '{saldo} ÷ {parcela} = {resposta} (arredondando para cima). Ter a data de quitação em vista ajuda a manter o plano.',
        montar: (p) => {
            const d = p.dividas?.find((x) => x.saldo >= 100);
            if (!d) return null;
            const parcela = Math.max(20, Math.round(d.saldo / 5 / 10) * 10);
            return {
                vars: { saldo: moeda(d.saldo), pessoa: d.nome, parcela: moeda(parcela) },
                resposta: Math.ceil(d.saldo / parcela),
                formato: 'inteiro',
                unidade: ['mês', 'meses'],
            };
        },
    },
    {
        codigo: 'M_DIVIDA_METADE',
        tema: 'DIVIDAS_JUROS',
        dificuldade: 1,
        enunciado: 'Sua dívida com {pessoa} está em {saldo}. Se pagar metade agora, quanto ainda fica faltando?',
        explicacao: 'Metade de {saldo} é {resposta}. Abater uma parte grande cedo reduz a preocupação e, em dívidas com juros, o custo.',
        montar: (p) => {
            const d = p.dividas?.find((x) => x.saldo >= 20);
            if (!d) return null;
            return { vars: { saldo: moeda(d.saldo), pessoa: d.nome }, resposta: arred(d.saldo / 2), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_ORCAMENTO_ESTOURO',
        tema: 'ORCAMENTO',
        dificuldade: 1,
        enunciado: 'Em {mes} o orçamento de {categoria} era {limite} e você gastou {gasto}. Quanto passou do limite?',
        explicacao: '{gasto} − {limite} = {resposta}. Se o estouro se repete, talvez o limite precise ser revisto.',
        montar: (p) => {
            const o = p.orcamentosEstourados?.[0];
            if (!o) return null;
            return {
                vars: { mes: mes(p), categoria: o.categoria, limite: moeda(o.limite), gasto: moeda(o.gasto) },
                resposta: arred(o.gasto - o.limite),
                formato: 'moeda',
            };
        },
    },
    {
        codigo: 'M_ORCAMENTO_PERCENTUAL',
        tema: 'ORCAMENTO',
        dificuldade: 2,
        enunciado: 'Em {mes} você gastou {gasto} em {categoria}, com limite de {limite}. Quantos por cento do limite usou?',
        explicacao: '{gasto} ÷ {limite} ≈ {resposta}. Acima de 100% é estouro; o Pulso avisa quando você chega a 80%.',
        montar: (p) => {
            const o = p.orcamentosEstourados?.[0];
            if (!o) return null;
            return {
                vars: { mes: mes(p), categoria: o.categoria, limite: moeda(o.limite), gasto: moeda(o.gasto) },
                resposta: Math.round((o.gasto / o.limite) * 100),
                formato: 'percentual',
            };
        },
    },
    {
        codigo: 'M_VR_POR_DIA',
        tema: 'BENEFICIOS',
        dificuldade: 1,
        enunciado: 'Em {mes} você recebeu {valor} de VR. Para durar 22 dias úteis, quanto dá para gastar por dia?',
        explicacao: '{valor} ÷ 22 ≈ {resposta}. Ficar abaixo desse valor em alguns dias cria folga para o fim do mês.',
        montar: (p) => {
            const vr = p.beneficios?.VR;
            if (!(vr > 0)) return null;
            return { vars: { mes: mes(p), valor: moeda(vr) }, resposta: arred(vr / 22), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_VA_POR_SEMANA',
        tema: 'BENEFICIOS',
        dificuldade: 1,
        enunciado: 'Seu VA de {mes} foi de {valor}. Dividindo por 4 semanas, quanto dá para o mercado em cada uma?',
        explicacao: '{valor} ÷ 4 = {resposta}. Uma lista de compras por semana ajuda a respeitar esse teto.',
        montar: (p) => {
            const va = p.beneficios?.VA;
            if (!(va > 0)) return null;
            return { vars: { mes: mes(p), valor: moeda(va) }, resposta: arred(va / 4), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_VT_PASSAGENS',
        tema: 'BENEFICIOS',
        dificuldade: 2,
        enunciado: 'Você recebeu {valor} de VT em {mes} e a passagem custa {passagem}. Quantas passagens isso paga?',
        explicacao: '{valor} ÷ {passagem} = {resposta} (sem contar frações). Assim você sabe se o VT cobre todos os dias de trabalho.',
        montar: (p) => {
            const vt = p.beneficios?.VT;
            if (!(vt > 0) || !(p.passagem > 0) || vt < p.passagem * 4) return null;
            return {
                vars: { mes: mes(p), valor: moeda(vt), passagem: moeda(p.passagem) },
                resposta: Math.floor(vt / p.passagem),
                formato: 'inteiro',
                unidade: ['passagem', 'passagens'],
            };
        },
    },
    {
        codigo: 'M_VIAGEM_POR_MES',
        tema: 'VIAGENS_CAMBIO',
        dificuldade: 1,
        enunciado: 'A viagem para {destino} está estimada em {total} e faltam {meses} meses. Quanto guardar por mês?',
        explicacao: '{total} ÷ {meses} ≈ {resposta} por mês. Viajar com o dinheiro já guardado evita voltar com parcelas.',
        montar: (p) => {
            const v = p.viagens?.find((x) => x.total > 0 && x.meses >= 2);
            if (!v) return null;
            return { vars: { destino: v.destino, total: moeda(v.total), meses: v.meses }, resposta: arred(v.total / v.meses), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_VIAGEM_MARGEM',
        tema: 'VIAGENS_CAMBIO',
        dificuldade: 2,
        enunciado: 'A viagem para {destino} está estimada em {total}. Com uma margem de 15% para imprevistos, quanto planejar?',
        explicacao: '{total} × 1,15 = {resposta}. A margem cobre câmbio, taxas e aquele passeio que surge na hora.',
        montar: (p) => {
            const v = p.viagens?.find((x) => x.total > 0);
            if (!v) return null;
            return { vars: { destino: v.destino, total: moeda(v.total) }, resposta: arred(v.total * 1.15), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_GASTO_POR_DIA',
        tema: 'CONSUMO',
        dificuldade: 2,
        enunciado: 'Em {mes} suas despesas somaram {total}. Quanto isso dá, em média, por dia do mês ({dias} dias)?',
        explicacao: '{total} ÷ {dias} ≈ {resposta} por dia. Pensar no gasto diário ajuda a perceber o peso das pequenas compras.',
        montar: (p) => {
            if (!(p.despesas > 0) || !p.diasMesAnterior) return null;
            return {
                vars: { mes: mes(p), total: moeda(p.despesas), dias: p.diasMesAnterior },
                resposta: arred(p.despesas / p.diasMesAnterior),
                formato: 'moeda',
            };
        },
    },
    {
        codigo: 'M_GASTO_POR_SEMANA',
        tema: 'CONSUMO',
        dificuldade: 1,
        enunciado: 'Suas despesas de {mes} foram {total}. Em 4 semanas, quanto isso dá por semana?',
        explicacao: '{total} ÷ 4 = {resposta}. Um teto semanal é mais fácil de acompanhar que um mensal.',
        montar: (p) => {
            if (!(p.despesas > 0)) return null;
            return { vars: { mes: mes(p), total: moeda(p.despesas) }, resposta: arred(p.despesas / 4), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_RESERVA_3',
        tema: 'RESERVA',
        dificuldade: 1,
        enunciado: 'Em {mes} suas despesas foram {total}. Quanto seria uma reserva de emergência de 3 meses?',
        explicacao: '{total} × 3 = {resposta}. É um bom primeiro alvo; o ideal vai de 3 a 6 meses de custo de vida.',
        montar: (p) => {
            if (!(p.despesas > 0)) return null;
            return { vars: { mes: mes(p), total: moeda(p.despesas) }, resposta: arred(p.despesas * 3), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_RESERVA_6',
        tema: 'RESERVA',
        dificuldade: 2,
        enunciado: 'Seu custo de vida em {mes} foi {total}. Quanto seria uma reserva de 6 meses?',
        explicacao: '{total} × 6 = {resposta}. Quem tem renda variável pode mirar ainda mais alto.',
        montar: (p) => {
            if (!(p.despesas > 0)) return null;
            return { vars: { mes: mes(p), total: moeda(p.despesas) }, resposta: arred(p.despesas * 6), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_RECORRENTES_ANO',
        tema: 'CONSUMO',
        dificuldade: 2,
        enunciado: 'Suas despesas recorrentes somam {valor} por mês. Quanto isso custa em um ano?',
        explicacao: '{valor} × 12 = {resposta}. Rever assinaturas de vez em quando ajuda a cortar o que não usa mais.',
        montar: (p) => {
            if (!(p.recorrentes > 0)) return null;
            return { vars: { valor: moeda(p.recorrentes) }, resposta: arred(p.recorrentes * 12), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_HORAS_DE_TRABALHO',
        tema: 'CONSUMO',
        dificuldade: 3,
        enunciado: 'Com renda de {receitas} em {mes} (cerca de 176 horas de trabalho), quantas horas pagaram os {valor} de {categoria}?',
        explicacao: '{receitas} ÷ 176 dá o valor da hora; {valor} ÷ esse valor ≈ {resposta}. Medir gastos em horas de trabalho muda a perspectiva.',
        montar: (p) => {
            const c = categoria(p);
            if (!c || !(p.receitas > 0)) return null;
            const horas = Math.round(c.valor / (p.receitas / 176));
            if (horas < 1) return null;
            return {
                vars: { mes: mes(p), receitas: moeda(p.receitas), valor: moeda(c.valor), categoria: c.nome },
                resposta: horas,
                formato: 'inteiro',
                unidade: ['hora', 'horas'],
            };
        },
    },
    {
        codigo: 'M_INFLACAO_CATEGORIA',
        tema: 'INFLACAO',
        dificuldade: 2,
        enunciado: 'Você gastou {valor} com {categoria} em {mes}. Se os preços subirem 10%, quanto vai gastar comprando o mesmo?',
        explicacao: '{valor} × 1,10 = {resposta}. Rever os limites do orçamento quando os preços sobem mantém o plano realista.',
        montar: (p) => {
            const c = categoria(p);
            if (!c) return null;
            return { vars: { mes: mes(p), valor: moeda(c.valor), categoria: c.nome }, resposta: arred(c.valor * 1.1), formato: 'moeda' };
        },
    },
    {
        codigo: 'M_CATEGORIA_ANO',
        tema: 'CONSUMO',
        dificuldade: 1,
        enunciado: 'Se você gastar todo mês o mesmo que em {mes} com {categoria} ({valor}), quanto vai em um ano?',
        explicacao: '{valor} × 12 = {resposta}. O valor anual ajuda a decidir se esse gasto vale o que custa.',
        montar: (p) => {
            const c = categoria(p);
            if (!c) return null;
            return { vars: { mes: mes(p), valor: moeda(c.valor), categoria: c.nome }, resposta: arred(c.valor * 12), formato: 'moeda' };
        },
    },
];

const preencher = (texto, vars) => texto.replace(/\{(\w+)\}/g, (inteiro, nome) => (nome in vars ? String(vars[nome]) : inteiro));

/** `{ enunciado, alternativas, indiceCorreto, explicacao }` ou `null` se faltar dado. */
const renderizarModelo = (modelo, perfil, rng) => {
    const dados = modelo.montar(perfil);
    if (!dados) return null;
    const { vars, resposta, formato, unidade = null } = dados;
    const { alternativas, indiceCorreto } = gerarAlternativas(resposta, formato, rng, unidade);
    const todas = { ...vars, resposta: formatar(resposta, formato, unidade) };
    return {
        enunciado: preencher(modelo.enunciado, todas),
        alternativas,
        indiceCorreto,
        explicacao: preencher(modelo.explicacao, todas),
    };
};

module.exports = {
    MODELOS,
    renderizarModelo,
    gerarAlternativas,
    formatar,
    moeda,
};
