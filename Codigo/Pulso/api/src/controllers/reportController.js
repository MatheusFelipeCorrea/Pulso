const reportService = require('../services/reportService');

const obterResumo = async (req, res, next) => {
    try {
        const data = await reportService.obterResumo(req.user.id, req.query);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const obterAnaliseCategoria = async (req, res, next) => {
    try {
        const data = await reportService.obterAnaliseCategoria(
            req.user.id,
            req.params.categoriaId,
            req.query
        );
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

const listarTransacoesExportacao = async (req, res, next) => {
    try {
        const data = await reportService.listarTransacoesExportacao(req.user.id, req.query);
        res.status(200).json(data);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    obterResumo,
    obterAnaliseCategoria,
    listarTransacoesExportacao,
};
