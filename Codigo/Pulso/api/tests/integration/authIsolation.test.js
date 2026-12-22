jest.mock('../../src/messaging', () => ({ getStatus: jest.fn(), publishOrRun: jest.fn() }));
jest.mock('../../src/realtime/socketServer', () => ({ getSocketStatus: jest.fn() }));
jest.mock('../../src/repositories/transactionRepository');
jest.mock('../../src/repositories/metaRepository');
jest.mock('../../src/repositories/viagemRepository');
jest.mock('../../src/repositories/budgetRepository');
jest.mock('../../src/repositories/debtRepository');
jest.mock('../../src/repositories/reminderRepository');
jest.mock('../../src/repositories/purchasePlanningRepository');
jest.mock('../../src/repositories/grupoRepository');
jest.mock('../../src/repositories/expenseSplitRepository');

const jwt = require('jsonwebtoken');
const request = require('supertest');
const app = require('../../src/app');
const env = require('../../src/config/env');
const { signAccessToken } = require('../../src/utils/tokenUtils');
const transactionRepository = require('../../src/repositories/transactionRepository');
const metaRepository = require('../../src/repositories/metaRepository');
const viagemRepository = require('../../src/repositories/viagemRepository');
const budgetRepository = require('../../src/repositories/budgetRepository');
const debtRepository = require('../../src/repositories/debtRepository');
const reminderRepository = require('../../src/repositories/reminderRepository');
const purchasePlanningRepository = require('../../src/repositories/purchasePlanningRepository');
const grupoRepository = require('../../src/repositories/grupoRepository');
const expenseSplitRepository = require('../../src/repositories/expenseSplitRepository');

const DONO = { id: 'usuario-dono', email: 'dono@pulso.test', nome: 'Dono' };
const INTRUSO = { id: 'usuario-intruso', email: 'intruso@pulso.test', nome: 'Intruso' };
const RECURSO_ID = 'clh3am8hi0000qwer1234abcd';

const bearer = (usuario) => `Bearer ${signAccessToken(usuario)}`;

/**
 * Simula o filtro por dono feito no banco (`where: { id, usuarioId }`): o registro só
 * é devolvido quando o usuário autenticado é o dono.
 */
const somenteDoDono = (registro) => async (id, usuarioId) =>
    id === registro.id && usuarioId === DONO.id ? registro : null;

describe('Autenticação das rotas (TST-01)', () => {
    const rotasProtegidas = [
        ['get', '/api/transacoes'],
        ['delete', `/api/transacoes/${RECURSO_ID}`],
        ['get', '/api/metas'],
        ['delete', `/api/metas/${RECURSO_ID}`],
        ['get', '/api/viagens'],
        ['get', `/api/viagens/${RECURSO_ID}`],
        ['get', '/api/orcamentos'],
        ['delete', `/api/orcamentos/${RECURSO_ID}`],
        ['get', '/api/dividas'],
        ['delete', `/api/dividas/${RECURSO_ID}`],
        ['get', '/api/lembretes'],
        ['delete', `/api/lembretes/${RECURSO_ID}`],
        ['get', '/api/planejamento-compra'],
        ['delete', `/api/planejamento-compra/${RECURSO_ID}`],
        ['get', '/api/grupos'],
        ['get', `/api/grupos/${RECURSO_ID}`],
        ['get', '/api/dashboard'],
        ['get', '/api/divisoes/ativas'],
        ['delete', `/api/divisoes/${RECURSO_ID}`],
    ];

    it.each(rotasProtegidas)('%s %s sem token responde 401', async (metodo, rota) => {
        const res = await request(app)[metodo](rota);
        expect(res.status).toBe(401);
    });

    it.each(rotasProtegidas)('%s %s com token inválido responde 401', async (metodo, rota) => {
        const res = await request(app)[metodo](rota).set('Authorization', 'Bearer token-forjado');
        expect(res.status).toBe(401);
    });

    it('rejeita token expirado', async () => {
        const expirado = jwt.sign(
            { type: 'access', sub: DONO.id, email: DONO.email, nome: DONO.nome },
            env.JWT_SECRET,
            { expiresIn: -10 }
        );
        const res = await request(app).get('/api/metas').set('Authorization', `Bearer ${expirado}`);
        expect(res.status).toBe(401);
    });

    it('rejeita token assinado com outro segredo', async () => {
        const forjado = jwt.sign(
            { type: 'access', sub: DONO.id },
            'segredo-de-outro-servidor-com-32-caracteres'
        );
        const res = await request(app).get('/api/metas').set('Authorization', `Bearer ${forjado}`);
        expect(res.status).toBe(401);
    });

    it('rejeita token que não é de acesso (ex.: troca OAuth)', async () => {
        const troca = jwt.sign({ type: 'oauth_exchange', sub: DONO.id }, env.JWT_SECRET, {
            expiresIn: '1m',
        });
        const res = await request(app).get('/api/metas').set('Authorization', `Bearer ${troca}`);
        expect(res.status).toBe(401);
    });

    it('aceita o token de acesso também pelo cookie pulso_access', async () => {
        metaRepository.buscarPorId.mockImplementation(somenteDoDono({ id: RECURSO_ID }));

        const res = await request(app)
            .delete(`/api/metas/${RECURSO_ID}`)
            .set('Cookie', `pulso_access=${signAccessToken(INTRUSO)}`);

        expect(res.status).toBe(404);
        expect(metaRepository.buscarPorId).toHaveBeenCalledWith(RECURSO_ID, INTRUSO.id);
    });
});

describe('Isolamento entre usuários (TST-01)', () => {
    const casos = [
        {
            modulo: 'transações',
            metodo: 'delete',
            rota: `/api/transacoes/${RECURSO_ID}`,
            preparar: () =>
                transactionRepository.buscarPorId.mockImplementation(
                    somenteDoDono({ id: RECURSO_ID, recorrente: false, paiId: null })
                ),
            busca: () => transactionRepository.buscarPorId,
            efeitos: () => [
                transactionRepository.excluir,
                transactionRepository.excluirMaeEFilhasAPartirDe,
                transactionRepository.promoverFilhaAMae,
            ],
        },
        {
            modulo: 'metas',
            metodo: 'delete',
            rota: `/api/metas/${RECURSO_ID}`,
            preparar: () => metaRepository.buscarPorId.mockImplementation(somenteDoDono({ id: RECURSO_ID })),
            busca: () => metaRepository.buscarPorId,
            efeitos: () => [metaRepository.excluir],
        },
        {
            modulo: 'aportes de metas',
            metodo: 'delete',
            rota: `/api/metas/${RECURSO_ID}/aportes/aporte-1`,
            preparar: () =>
                metaRepository.buscarPorId.mockImplementation(
                    somenteDoDono({ id: RECURSO_ID, valorAtual: 100, aportes: [] })
                ),
            busca: () => metaRepository.buscarPorId,
            efeitos: () => [metaRepository.excluirAporte],
        },
        {
            modulo: 'viagens',
            metodo: 'get',
            rota: `/api/viagens/${RECURSO_ID}`,
            preparar: () => viagemRepository.buscarPorId.mockImplementation(somenteDoDono({ id: RECURSO_ID })),
            busca: () => viagemRepository.buscarPorId,
            efeitos: () => [],
        },
        {
            modulo: 'viagens (exclusão)',
            metodo: 'delete',
            rota: `/api/viagens/${RECURSO_ID}`,
            preparar: () => viagemRepository.buscarPorId.mockImplementation(somenteDoDono({ id: RECURSO_ID })),
            busca: () => viagemRepository.buscarPorId,
            efeitos: () => [viagemRepository.excluir],
        },
        {
            modulo: 'orçamentos',
            metodo: 'delete',
            rota: `/api/orcamentos/${RECURSO_ID}`,
            preparar: () => budgetRepository.buscarPorId.mockImplementation(somenteDoDono({ id: RECURSO_ID })),
            busca: () => budgetRepository.buscarPorId,
            efeitos: () => [budgetRepository.deletar],
        },
        {
            modulo: 'dívidas',
            metodo: 'delete',
            rota: `/api/dividas/${RECURSO_ID}`,
            preparar: () =>
                debtRepository.buscarPorId.mockImplementation(
                    somenteDoDono({ id: RECURSO_ID, quitada: false })
                ),
            busca: () => debtRepository.buscarPorId,
            efeitos: () => [debtRepository.excluir],
        },
        {
            modulo: 'lembretes',
            metodo: 'delete',
            rota: `/api/lembretes/${RECURSO_ID}`,
            preparar: () =>
                reminderRepository.buscarPorId.mockImplementation(
                    somenteDoDono({ id: RECURSO_ID, googleEventId: null })
                ),
            busca: () => reminderRepository.buscarPorId,
            efeitos: () => [reminderRepository.deletar],
        },
        {
            modulo: 'planejamento de compras',
            metodo: 'delete',
            rota: `/api/planejamento-compra/${RECURSO_ID}`,
            preparar: () =>
                purchasePlanningRepository.buscarPorId.mockImplementation(
                    somenteDoDono({ id: RECURSO_ID, status: 'PLANEJADO' })
                ),
            busca: () => purchasePlanningRepository.buscarPorId,
            efeitos: () => [purchasePlanningRepository.excluir],
        },
        {
            modulo: 'divisões',
            metodo: 'delete',
            rota: `/api/divisoes/${RECURSO_ID}`,
            preparar: () =>
                expenseSplitRepository.buscarPorId.mockImplementation(
                    somenteDoDono({ id: RECURSO_ID, status: 'ATIVA' })
                ),
            busca: () => expenseSplitRepository.buscarPorId,
            efeitos: () => [expenseSplitRepository.excluir],
        },
        {
            modulo: 'grupos',
            metodo: 'get',
            rota: `/api/grupos/${RECURSO_ID}`,
            preparar: () => grupoRepository.buscarPorId.mockImplementation(somenteDoDono({ id: RECURSO_ID })),
            busca: () => grupoRepository.buscarPorId,
            efeitos: () => [],
        },
    ];

    it.each(casos)(
        '$modulo: $metodo de recurso de outro usuário responde 404 sem efeitos',
        async ({ metodo, rota, preparar, busca, efeitos }) => {
            preparar();

            const res = await request(app)[metodo](rota).set('Authorization', bearer(INTRUSO));

            expect(res.status).toBe(404);
            expect(busca()).toHaveBeenCalled();
            for (const [id, usuarioId] of busca().mock.calls) {
                expect(id).toBe(RECURSO_ID);
                expect(usuarioId).toBe(INTRUSO.id);
            }
            for (const efeito of efeitos()) {
                expect(efeito).not.toHaveBeenCalled();
            }
        }
    );

    it.each([
        ['metas', `/api/metas/${RECURSO_ID}`, () => metaRepository, 'excluir'],
        ['orçamentos', `/api/orcamentos/${RECURSO_ID}`, () => budgetRepository, 'deletar'],
        ['lembretes', `/api/lembretes/${RECURSO_ID}`, () => reminderRepository, 'deletar'],
    ])('%s: o dono consegue excluir o próprio recurso (controle positivo)', async (_m, rota, repo, efeito) => {
        repo().buscarPorId.mockImplementation(somenteDoDono({ id: RECURSO_ID, googleEventId: null }));

        const res = await request(app).delete(rota).set('Authorization', bearer(DONO));

        expect(res.status).toBe(204);
        expect(repo()[efeito]).toHaveBeenCalled();
    });

    it('usa sempre o usuário do token, ignorando usuarioId enviado no corpo', async () => {
        metaRepository.buscarPorId.mockImplementation(somenteDoDono({ id: RECURSO_ID }));

        const res = await request(app)
            .patch(`/api/metas/${RECURSO_ID}`)
            .set('Authorization', bearer(INTRUSO))
            .send({ nome: 'Tomada', usuarioId: DONO.id });

        expect([400, 404]).toContain(res.status);
        expect(metaRepository.atualizar).not.toHaveBeenCalled();
        for (const [, usuarioId] of metaRepository.buscarPorId.mock.calls) {
            expect(usuarioId).toBe(INTRUSO.id);
        }
    });
});
