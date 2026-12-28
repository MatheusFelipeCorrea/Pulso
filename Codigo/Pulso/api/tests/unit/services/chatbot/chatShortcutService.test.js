const { atalhosDoPerfil, MAX_ATALHOS } = require('../../../../src/services/chatbot/chatShortcutService');

const contexto = (extra = {}) => ({
    temDados: true,
    categorias: [{ nome: 'Mercado', atual: 100 }],
    orcamento: [],
    metas: [],
    perfil: {},
    ...extra,
});

describe('chatShortcutService (RF-221)', () => {
    it('usuário sem dados recebe só os atalhos básicos', () => {
        const ids = atalhosDoPerfil(contexto({ temDados: false, categorias: [] })).map((a) => a.id);
        expect(ids).toEqual(['saldo', 'lancar-gasto', 'conteudos']);
    });

    it('mostra orçamento só quando há categoria perto do limite', () => {
        expect(atalhosDoPerfil(contexto()).map((a) => a.id)).not.toContain('orcamento');
        const ids = atalhosDoPerfil(contexto({ orcamento: [{ percentualUsado: 92 }] })).map((a) => a.id);
        expect(ids).toContain('orcamento');
    });

    it('mostra VA/VR conforme o perfil e dívidas conforme o extra', () => {
        const base = contexto({ perfil: { usaVa: true } });
        expect(atalhosDoPerfil(base).map((a) => a.id)).toContain('beneficios');
        expect(atalhosDoPerfil(base).map((a) => a.id)).not.toContain('dividas');
        expect(atalhosDoPerfil(base, { temDividas: true }).map((a) => a.id)).toContain('dividas');
    });

    it('limita a 6 e ordena por prioridade, sem expor campos internos', () => {
        const lista = atalhosDoPerfil(
            contexto({ orcamento: [{ percentualUsado: 99 }], metas: [{ nome: 'x' }], perfil: { usaVa: true } }),
            { temDividas: true }
        );
        expect(lista).toHaveLength(MAX_ATALHOS);
        expect(lista[0].id).toBe('saldo');
        expect(lista.map((a) => a.id)).toEqual(expect.arrayContaining(['orcamento', 'beneficios', 'metas', 'dividas']));
        expect(Object.keys(lista[0]).sort()).toEqual(['id', 'mensagem', 'rotulo']);
    });
});
