let rateLimitInstance = 0;

const mockRateLimit = jest.fn(() => {
    rateLimitInstance += 1;
    return { max: 5, instanceId: rateLimitInstance };
});

jest.mock('express-rate-limit', () => ({
    rateLimit: (...args) => mockRateLimit(...args),
}));

describe('authRateLimit middleware', () => {
    beforeEach(() => {
        rateLimitInstance = 0;
        mockRateLimit.mockReset();
        mockRateLimit.mockImplementation(() => {
            rateLimitInstance += 1;
            return { max: 5, instanceId: rateLimitInstance };
        });
    });

    it('cria limitadores independentes por rota sensível', () => {
        jest.isolateModules(() => {
            const limiters = require('../../../src/middlewares/authRateLimit');

            expect(mockRateLimit).toHaveBeenCalledTimes(10);
            expect(limiters.authLoginRateLimit.instanceId).not.toBe(
                limiters.authRegisterRateLimit.instanceId
            );
            expect(limiters.authForgotPasswordRateLimit.instanceId).not.toBe(
                limiters.authLoginRateLimit.instanceId
            );
            expect(limiters.authSensitiveRateLimit).toBe(limiters.authLoginRateLimit);
        });
    });

    it('limita também por conta, contando só as falhas', () => {
        jest.isolateModules(() => {
            require('../../../src/middlewares/authRateLimit');
        });

        const opcoes = mockRateLimit.mock.calls.map(([o]) => o).find((o) => o.keyGenerator);
        expect(opcoes).toMatchObject({ windowMs: 15 * 60 * 1000, max: 10, skipSuccessfulRequests: true });
        expect(opcoes.keyGenerator({ body: { email: ' Ana@Pulso.dev ' }, ip: '1.1.1.1' })).toBe('ana@pulso.dev');
    });

    it('configura 5 req/min com mensagem padronizada', () => {
        jest.isolateModules(() => {
            require('../../../src/middlewares/authRateLimit');
        });

        expect(mockRateLimit).toHaveBeenCalledWith(
            expect.objectContaining({
                windowMs: 60000,
                max: 5,
                standardHeaders: true,
                legacyHeaders: false,
                message: {
                    status: 'error',
                    message: 'Muitas tentativas. Aguarde um minuto e tente novamente.',
                },
            })
        );
    });
});
