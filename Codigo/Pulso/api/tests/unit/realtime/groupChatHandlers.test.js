jest.mock('../../../src/repositories/grupoRepository', () => ({ buscarMembro: jest.fn() }));

const { registerGroupChatHandlers } = require('../../../src/realtime/groupChatHandlers');

/** Um cliente pode emitir `null`: nenhum listener pode lançar (derrubava o processo). */
describe('groupChatHandlers com payload nulo', () => {
    const conectar = () => {
        const handlers = {};
        registerGroupChatHandlers({
            data: { user: { id: 'u1', nome: 'Ana' } },
            rooms: new Set(),
            on: (evento, fn) => {
                handlers[evento] = fn;
            },
            join: jest.fn(),
            leave: jest.fn(),
            to: jest.fn(),
        });
        return handlers;
    };

    it.each(['chat:join', 'chat:leave', 'chat:typing'])('%s não lança', async (evento) => {
        await expect(Promise.resolve(conectar()[evento](null, jest.fn()))).resolves.not.toThrow();
    });
});
