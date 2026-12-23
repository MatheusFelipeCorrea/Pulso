const calendarService = require('../services/calendarService');

const googleCalendarService = require('../services/googleCalendarService');
const googleCalendarSync = require('../services/googleCalendarSyncService');

const env = require('../config/env');
const logger = require('../utils/logger');



const obterMes = async (req, res, next) => {

    try {

        const conectado = await googleCalendarSync.estaConectado(req.user.id);
        if (conectado) {
            try {
                await googleCalendarSync.importarAlteracoesDoGoogle(req.user.id);
            } catch {
                // Falha na importação não impede a visão do mês
            }
        }

        const dados = await calendarService.obterVisaoMes(req.user.id, req.query);

        res.status(200).json(dados);

    } catch (error) {

        next(error);

    }

};



const obterDia = async (req, res, next) => {

    try {

        const dados = await calendarService.obterDetalheDia(req.user.id, req.query);

        res.status(200).json(dados);

    } catch (error) {

        next(error);

    }

};



const obterStatusGoogle = async (req, res, next) => {

    try {

        const status = await googleCalendarService.obterStatus(req.user.id);

        res.status(200).json(status);

    } catch (error) {

        next(error);

    }

};



const obterUrlGoogle = async (req, res, next) => {

    try {

        const dados = await googleCalendarService.obterUrlConexao(req.user.id, req);

        res.status(200).json(dados);

    } catch (error) {

        next(error);

    }

};



// PULSO-TASK-171 (SEC-01): rota pública (redirecionamento do Google). O usuário vem
// do `state` assinado e de uso único; qualquer falha volta ao front com `google=error`.
const callbackGoogle = async (req, res) => {

    try {

        // const { code, state: usuarioId } = req.query; // PULSO-TASK-171: state era o id em claro
        const { code, state, error: erroGoogle } = req.query;

        if (erroGoogle) {
            throw new Error(`Google retornou erro na autorização: ${erroGoogle}`);
        }

        // const usuarioId = googleCalendarService.consumirStateOAuth(state); // PULSO-TASK-232: agora assíncrono (banco)
        const usuarioId = await googleCalendarService.consumirStateOAuth(state);

        const redirectUri = googleCalendarService.buildRedirectUri(req);

        await googleCalendarService.processarCallback(code, usuarioId, redirectUri);

        res.redirect(`${env.FRONTEND_URL}/calendar?google=connected`);

    } catch (error) {

        logger.warn(`Falha no callback do Google Agenda: ${error.message}`);

        res.redirect(`${env.FRONTEND_URL}/calendar?google=error`);

    }

};



const desconectarGoogle = async (req, res, next) => {

    try {

        await googleCalendarService.desconectar(req.user.id);

        res.status(204).send();

    } catch (error) {

        next(error);

    }

};



const obterPendentesSyncGoogle = async (req, res, next) => {

    try {

        const pendentes = await googleCalendarSync.contarPendentesSync(req.user.id);

        res.status(200).json(pendentes);

    } catch (error) {

        next(error);

    }

};



const sincronizarPendentesGoogle = async (req, res, next) => {

    try {

        const resultado = await googleCalendarSync.sincronizarPendentes(

            req.user.id,

            req.body.escopo ?? 'futuros'

        );

        try {
            await googleCalendarSync.importarAlteracoesDoGoogle(req.user.id);
        } catch {
            // Exportação concluída mesmo se importação falhar
        }

        res.status(200).json(resultado);

    } catch (error) {

        next(error);

    }

};



module.exports = {

    obterMes,

    obterDia,

    obterStatusGoogle,

    obterUrlGoogle,

    callbackGoogle,

    desconectarGoogle,

    obterPendentesSyncGoogle,

    sincronizarPendentesGoogle,

};

