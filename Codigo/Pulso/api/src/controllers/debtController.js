const debtService = require('../services/debtService');
const { listarDividasQuerySchema } = require('../schemas/debtSchemas');

// PULSO-TASK-210 (BUG-16b): no Express 5 `req.query` é somente leitura e o validateMiddleware não
// consegue substituí-lo; sem isto `quitada` chega como string e o filtro não é aplicado no banco.
// PULSO-TASK-231 (BUG-26): o middleware passou a entregar o `req.query` já convertido, então isto
// ficou redundante; mantido como salvaguarda. Com valores já convertidos (`quitada` boolean) o
// reparse falha e a query é repassada como veio.
const filtrosValidados = (query) => {
    const resultado = listarDividasQuerySchema.safeParse({ query });
    return resultado.success ? resultado.data.query : query;
};

const listar = async (req, res, next) => {
    try {
        // const resultado = await debtService.listarDividas(req.user.id, req.query);
        const resultado = await debtService.listarDividas(req.user.id, filtrosValidados(req.query));

        res.set('X-Total-Count', String(resultado.total));
        res.set('X-Total-Pages', String(resultado.paginas));
        res.set('X-Current-Page', String(resultado.pagina));

        res.status(200).json(resultado.dividas);
    } catch (error) {
        next(error);
    }
};

const obterResumo = async (req, res, next) => {
    try {
        const resumo = await debtService.calcularResumo(req.user.id);
        res.status(200).json(resumo);
    } catch (error) {
        next(error);
    }
};

const criar = async (req, res, next) => {
    try {
        const divida = await debtService.criarDivida(req.user.id, req.body);
        res.status(201).json(divida);
    } catch (error) {
        next(error);
    }
};

const editar = async (req, res, next) => {
    try {
        const divida = await debtService.editarDivida(req.user.id, req.params.id, req.body);
        res.status(200).json(divida);
    } catch (error) {
        next(error);
    }
};

const registrarPagamento = async (req, res, next) => {
    try {
        const resultado = await debtService.registrarPagamento(req.user.id, req.params.id, req.body);
        res.status(201).json(resultado);
    } catch (error) {
        next(error);
    }
};

const excluirPagamento = async (req, res, next) => {
    try {
        const divida = await debtService.excluirPagamento(
            req.user.id,
            req.params.id,
            req.params.pagamentoId
        );
        res.status(200).json(divida);
    } catch (error) {
        next(error);
    }
};

const quitar = async (req, res, next) => {
    try {
        const divida = await debtService.quitarDivida(req.user.id, req.params.id);
        res.status(200).json(divida);
    } catch (error) {
        next(error);
    }
};

const reabrir = async (req, res, next) => {
    try {
        const divida = await debtService.reabrirDivida(req.user.id, req.params.id);
        res.status(200).json(divida);
    } catch (error) {
        next(error);
    }
};

const excluir = async (req, res, next) => {
    try {
        await debtService.excluirDivida(req.user.id, req.params.id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};

module.exports = {
    listar,
    obterResumo,
    criar,
    editar,
    registrarPagamento,
    excluirPagamento,
    quitar,
    reabrir,
    excluir,
};
