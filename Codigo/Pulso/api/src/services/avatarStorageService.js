const fs = require('fs').promises;
const path = require('path');
const AppError = require('../utils/appError');
const env = require('../config/env');
const logger = require('../utils/logger');
const { ALLOWED_MIMES, validateImageFile } = require('./grupoImageStorageService');

const PASTA_LOCAL = path.join(__dirname, '../../uploads/avatares');
const CAMINHO_LOCAL = '/api/uploads/avatares/';

/** O tipo informado pelo navegador pode ser forjado: confere os primeiros bytes do arquivo. */
const assinaturaConfere = (mimetype, buffer) => {
    if (!buffer || buffer.length < 12) return false;
    if (mimetype === 'image/jpeg') return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    if (mimetype === 'image/png') return buffer.subarray(0, 4).toString('hex') === '89504e47';
    return (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
};

const salvar = async (usuarioId, file) => {
    validateImageFile(file);
    if (!assinaturaConfere(file.mimetype, file.buffer)) {
        throw new AppError('Formato inválido. Use JPG, PNG ou WEBP.', 400);
    }

    const ext = ALLOWED_MIMES[file.mimetype];

    if (env.BLOB_READ_WRITE_TOKEN) {
        const { put } = require('@vercel/blob');
        const blob = await put(`avatares/${usuarioId}${ext}`, file.buffer, {
            access: 'public',
            contentType: file.mimetype,
            addRandomSuffix: true,
        });
        return blob.url;
    }

    if (process.env.VERCEL) {
        throw new AppError(
            'Upload de imagem indisponível: configure BLOB_READ_WRITE_TOKEN na Vercel',
            503
        );
    }

    await fs.mkdir(PASTA_LOCAL, { recursive: true });
    const nome = `${usuarioId}-${Date.now()}${ext}`;
    await fs.writeFile(path.join(PASTA_LOCAL, nome), file.buffer);

    const base = (env.API_PUBLIC_URL || `http://localhost:${env.PORT}`).replace(/\/$/, '');
    return `${base}${CAMINHO_LOCAL}${nome}`;
};

/** Apaga só o que o Pulso armazenou (a foto do Google é de fora). Falha não interrompe o fluxo. */
const remover = async (url) => {
    if (!url) return;

    try {
        const { hostname, pathname } = new URL(url);

        if (pathname.startsWith(CAMINHO_LOCAL)) {
            await fs.unlink(path.join(PASTA_LOCAL, path.basename(pathname)));
            return;
        }

        if (
            env.BLOB_READ_WRITE_TOKEN &&
            hostname.endsWith('.blob.vercel-storage.com') &&
            pathname.startsWith('/avatares/')
        ) {
            const { del } = require('@vercel/blob');
            await del(url);
        }
    } catch (error) {
        logger.warn(`Falha ao apagar foto de perfil anterior: ${error.message}`);
    }
};

module.exports = { salvar, remover, assinaturaConfere };
