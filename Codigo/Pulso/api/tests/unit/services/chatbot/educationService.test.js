jest.mock('../../../../src/providers/youtubeProvider', () => ({
    buscarVideos: jest.fn(),
    linkDeBusca: jest.fn(),
}));

const youtubeProvider = require('../../../../src/providers/youtubeProvider');
const { pediuConteudo, temasDoPedido, temaPermitido, temasDoPerfil, sugerir } = require('../../../../src/services/chatbot/educationService');

const contexto = (sobrescrever = {}) => ({
    resumo: { receitas: 3000, despesas: 2000, saldo: 1000 },
    orcamento: [],
    categorias: [],
    metas: [],
    perfil: {},
    ...sobrescrever,
});

describe('educationService (PULSO-TASK-273, RN-179)', () => {
    beforeEach(() => {
        youtubeProvider.buscarVideos.mockResolvedValue(null);
        youtubeProvider.linkDeBusca.mockImplementation(
            (tema) => `https://www.youtube.com/results?search_query=${encodeURIComponent(tema)}`
        );
    });

    describe('pediuConteudo (trava determinística)', () => {
        it.each([
            ['me indica um vídeo sobre orçamento'],
            ['quais conteúdos de educação financeira você recomenda?'],
            ['quero aprender a investir'],
            ['tem algum curso bom?'],
            ['me recomenda um canal'],
            ['sugira um livro'],
            ['Educação Financeira para iniciantes'],
            ['Quais conteúdos de educação financeira você me recomenda?'],
            ['Me indique conteúdos de educação financeira'],
            ['Quais conteúdos de educação financeira você me recomenda?'],
            ['Me indique um vídeo sobre orçamento'],
        ])('reconhece %j', (mensagem) => {
            expect(pediuConteudo(mensagem)).toBe(true);
        });

        it.each([
            ['quanto gastei este mês?'],
            ['gastei 45 no almoço'],
            ['qual meu saldo'],
            ['como está meu orçamento?'],
            ['gastei 200 no curso de inglês'],
            ['comprei um livro de 50'],
            ['o que você recomenda para economizar?'],
            [''],
        ])('não dispara em %j', (mensagem) => {
            expect(pediuConteudo(mensagem)).toBe(false);
        });
    });

    describe('temaPermitido', () => {
        it.each([['bitcoin para iniciantes'], ['como ganhar com apostas'], ['day trade com alavancagem'], ['ficar rico rápido'], ['ab']])(
            'bloqueia %j',
            (tema) => {
                expect(temaPermitido(tema)).toBe(false);
            }
        );

        it.each([['como montar um orçamento'], ['reserva de emergência'], ['como sair das dívidas']])('libera %j', (tema) => {
            expect(temaPermitido(tema)).toBe(true);
        });
    });

    describe('temasDoPerfil', () => {
        it('usa saldo negativo, orçamento estourado, maior categoria, metas e VA/VR', () => {
            const temas = temasDoPerfil(
                contexto({
                    resumo: { receitas: 1000, despesas: 2000, saldo: -1000 },
                    orcamento: [{ percentualUsado: 120 }],
                    categorias: [{ nome: 'Alimentação', atual: 500 }],
                    metas: [{ nome: 'Viagem' }],
                    perfil: { usaVa: true },
                })
            );
            expect(temas).toEqual([
                'como sair do vermelho e organizar as finanças',
                'como montar e cumprir um orçamento mensal',
                'como economizar em alimentação',
                'como alcançar metas financeiras',
                'como usar bem o vale-alimentação e o vale-refeição',
                'educação financeira para iniciantes',
            ]);
        });

        it('perfil vazio cai no tema geral', () => {
            expect(temasDoPerfil(contexto())).toEqual(['educação financeira para iniciantes']);
        });
    });

    describe('sugerir', () => {
        it('sem vídeos da API devolve links de busca (fallback)', async () => {
            const resultado = await sugerir(contexto({ categorias: [{ nome: 'Lazer', atual: 300 }] }));
            expect(resultado.fonte).toBe('busca');
            expect(resultado.videos).toEqual([]);
            expect(resultado.links.map((l) => l.tema)).toEqual(['como economizar em lazer', 'educação financeira para iniciantes']);
            expect(resultado.links[0].url).toContain('youtube.com/results');
        });

        it('com a API devolve vídeos com o tema', async () => {
            youtubeProvider.buscarVideos.mockResolvedValue([{ id: 'abc', titulo: 'T', canal: 'C', miniatura: null, url: 'u' }]);
            const resultado = await sugerir(contexto());
            expect(resultado.fonte).toBe('api');
            expect(resultado.videos[0]).toMatchObject({ id: 'abc', tema: 'educação financeira para iniciantes' });
            expect(resultado.links).toEqual([]);
        });

        it('mistura: vídeo quando há, link quando não há', async () => {
            youtubeProvider.buscarVideos
                .mockResolvedValueOnce([{ id: 'abc', titulo: 'T', canal: 'C', miniatura: null, url: 'u' }])
                .mockResolvedValueOnce(null);
            const resultado = await sugerir(contexto({ metas: [{ nome: 'x' }] }), ['reserva de emergência']);
            expect(resultado.videos).toHaveLength(1);
            expect(resultado.links).toHaveLength(2);
        });

        it('filtra temas proibidos vindos da IA e limita a 3 temas', async () => {
            const resultado = await sugerir(
                contexto({ metas: [{ nome: 'x' }], categorias: [{ nome: 'Lazer', atual: 1 }] }),
                ['investir em bitcoin', 'apostas esportivas', 'tema bom um', 'tema bom dois']
            );
            const temas = resultado.links.map((l) => l.tema);
            expect(temas).toHaveLength(3);
            expect(temas.join(' ')).not.toMatch(/bitcoin|apostas/);
            expect(temas.slice(0, 2)).toEqual(['tema bom um', 'tema bom dois']);
        });

        it('usa o tema do pedido e descarta vídeo proibido', async () => {
            expect(temasDoPedido('me indica um vídeo sobre orçamento?')).toEqual(['orçamento']);
            expect(temasDoPedido('Me indique conteúdos de educação financeira')).toEqual([]);
            youtubeProvider.buscarVideos.mockResolvedValue([
                { id: 'x', titulo: 'Bitcoin vai explodir', canal: 'C' },
                { id: 'y', titulo: 'Orçamento simples', canal: 'D' },
            ]);
            const resultado = await sugerir(contexto());
            expect(resultado.videos.map((v) => v.id)).toEqual(['y']);
        });

        it('remove links de dentro do tema da IA', async () => {
            const resultado = await sugerir(contexto(), ['orçamento http://malicioso.com/x']);
            expect(resultado.links[0].tema).toBe('orçamento');
        });
    });
});
