jest.mock('../../../src/services/calendarService');
jest.mock('../../../src/services/googleCalendarService', () => ({
    obterStatus: jest.fn(),
    obterUrlConexao: jest.fn(),
    consumirStateOAuth: jest.fn(),
    processarCallback: jest.fn(),
    desconectar: jest.fn(),
    buildRedirectUri: jest.fn(),
}));
jest.mock('../../../src/services/googleCalendarSyncService', () => ({
    estaConectado: jest.fn(),
    importarAlteracoesDoGoogle: jest.fn(),
    contarPendentesSync: jest.fn(),
    sincronizarPendentes: jest.fn(),
}));

const googleCalendarService = require('../../../src/services/googleCalendarService');
const calendarController = require('../../../src/controllers/calendarController');
const AppError = require('../../../src/utils/appError');

const FRONT = 'http://localhost:5173';

const buildRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    redirect: jest.fn().mockReturnThis(),
});

describe('calendarController.callbackGoogle (SEC-01)', () => {
    beforeEach(() => {
        googleCalendarService.buildRedirectUri.mockReturnValue('https://api/callback');
    });

    it('vincula o usuário do state válido e redireciona com sucesso', async () => {
        googleCalendarService.consumirStateOAuth.mockReturnValue('u1');
        googleCalendarService.processarCallback.mockResolvedValue({ sucesso: true });
        const res = buildRes();
        const next = jest.fn();

        await calendarController.callbackGoogle(
            { query: { code: 'c1', state: 'assinado' } },
            res,
            next
        );

        expect(googleCalendarService.consumirStateOAuth).toHaveBeenCalledWith('assinado');
        expect(googleCalendarService.processarCallback).toHaveBeenCalledWith(
            'c1',
            'u1',
            'https://api/callback'
        );
        expect(res.redirect).toHaveBeenCalledWith(`${FRONT}/calendar?google=connected`);
        expect(next).not.toHaveBeenCalled();
    });

    it('state forjado não vincula e redireciona com falha', async () => {
        googleCalendarService.consumirStateOAuth.mockImplementation(() => {
            throw new AppError('Autorização do Google inválida ou expirada', 400);
        });
        const res = buildRes();
        const next = jest.fn();

        await calendarController.callbackGoogle(
            { query: { code: 'c1', state: 'u-vitima' } },
            res,
            next
        );

        expect(googleCalendarService.processarCallback).not.toHaveBeenCalled();
        expect(res.redirect).toHaveBeenCalledWith(`${FRONT}/calendar?google=error`);
        expect(next).not.toHaveBeenCalled();
    });

    it('state já consumido (rejeição assíncrona do banco) não vincula e redireciona com falha', async () => {
        googleCalendarService.consumirStateOAuth.mockRejectedValue(
            new AppError('Autorização do Google inválida ou expirada', 400)
        );
        const res = buildRes();
        const next = jest.fn();

        await calendarController.callbackGoogle(
            { query: { code: 'c1', state: 'assinado' } },
            res,
            next
        );

        expect(googleCalendarService.processarCallback).not.toHaveBeenCalled();
        expect(res.redirect).toHaveBeenCalledWith(`${FRONT}/calendar?google=error`);
        expect(next).not.toHaveBeenCalled();
    });

    it('erro devolvido pelo Google redireciona com falha sem consumir o state', async () => {
        const res = buildRes();

        await calendarController.callbackGoogle(
            { query: { error: 'access_denied', state: 'assinado' } },
            res,
            jest.fn()
        );

        expect(googleCalendarService.consumirStateOAuth).not.toHaveBeenCalled();
        expect(res.redirect).toHaveBeenCalledWith(`${FRONT}/calendar?google=error`);
    });

    it('falha na troca do code redireciona com falha', async () => {
        googleCalendarService.consumirStateOAuth.mockReturnValue('u1');
        googleCalendarService.processarCallback.mockRejectedValue(new Error('invalid_grant'));
        const res = buildRes();

        await calendarController.callbackGoogle(
            { query: { code: 'c1', state: 'assinado' } },
            res,
            jest.fn()
        );

        expect(res.redirect).toHaveBeenCalledWith(`${FRONT}/calendar?google=error`);
    });
});
