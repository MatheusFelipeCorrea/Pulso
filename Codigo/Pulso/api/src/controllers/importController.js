const AppError = require('../utils/appError');
const importService = require('../services/importService');

const analisarArquivo = async (req, res, next) => {
    try {
        if (!req.file) {
            throw new AppError('Arquivo é obrigatório', 400);
        }

        let mapeamento = {};
        if (req.body.mapeamento) {
            // PULSO-TASK-218 (BUG-18): responder 400 para JSON malformado ou formato não-objeto
            // mapeamento = JSON.parse(req.body.mapeamento);
            let parsedMapeamento;
            try {
                parsedMapeamento = JSON.parse(req.body.mapeamento);
            } catch {
                throw new AppError('Mapeamento de colunas inválido', 400);
            }
            if (
                !parsedMapeamento ||
                typeof parsedMapeamento !== 'object' ||
                Array.isArray(parsedMapeamento)
            ) {
                throw new AppError('Mapeamento de colunas inválido', 400);
            }
            mapeamento = parsedMapeamento;
        }

        const resultado = await importService.analisarArquivo(req.user.id, {
            buffer: req.file.buffer,
            filename: req.file.originalname,
            origem: req.body.origem,
            mapeamento,
        });

        res.json(resultado);
    } catch (error) {
        next(error);
    }
};

const confirmarImportacao = async (req, res, next) => {
    try {
        const resultado = await importService.confirmarImportacao(req.user.id, req.body);
        res.json(resultado);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    analisarArquivo,
    confirmarImportacao,
};
