const http = require('http');
const app = require('./app');
const env = require('./config/env');
const logger = require('./utils/logger');
const prisma = require('./config/database');
const messaging = require('./messaging');
const { registerJobConsumers, startJobSchedulers } = require('./jobs/dispatcher');
const { initSocket, closeSocket } = require('./realtime/socketServer');

const SHUTDOWN_TIMEOUT_MS = 10_000;

const start = async () => {
    try {
        // Testa conexão com o banco
        await prisma.$connect();
        logger.info('🗄️  Banco de dados conectado');

        if (env.NODE_ENV !== 'test') {
            if (messaging.getStatus() === 'disabled') {
                logger.info('🐇 RabbitMQ desativado (sem AMQP_URL) — jobs executam localmente');
            } else {
                registerJobConsumers();
                messaging.registerEventConsumers();
                messaging.start().catch(() => {});
            }
        }

        // Na Vercel os jobs rodam via /api/cron/* (vercel.json crons)
        if (!process.env.VERCEL) {
            if (env.NODE_ENV !== 'test') startJobSchedulers();
        } else {
            logger.info('⏭️  Cron local desativado (ambiente Vercel)');
        }

        const port = Number(env.PORT) || 3333;
        const httpServer = http.createServer(app);
        initSocket(httpServer);

        httpServer.listen(port, '0.0.0.0', () => {
            logger.info(`💜 Pulso API rodando em 0.0.0.0:${port}`);
            logger.info(`📚 Docs: http://localhost:${port}/api/docs`);
            logger.info(`🏥 Health: http://localhost:${port}/api/health`);
        });

        let shuttingDown = false;
        const shutdown = async (signal) => {
            if (shuttingDown) return;
            shuttingDown = true;
            logger.info(`🛑 Sinal ${signal} recebido — encerrando Pulso API graciosamente...`);
            setTimeout(() => process.exit(0), SHUTDOWN_TIMEOUT_MS).unref();

            // io.close() desconecta os sockets e também fecha o httpServer
            await closeSocket();
            await messaging.stop().catch(() => {});
            await prisma.$disconnect().catch(() => {});
            process.exit(0);
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    } catch (error) {
        logger.error('❌ Falha ao iniciar o servidor:');
        logger.error(error.message);
        process.exit(1);
    }
};

start();