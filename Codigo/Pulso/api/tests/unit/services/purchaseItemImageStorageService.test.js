jest.mock('fs', () => ({
    promises: {
        mkdir: jest.fn(),
        writeFile: jest.fn(),
    },
}));

jest.mock('@vercel/blob', () => ({
    put: jest.fn(),
}));

const fs = require('fs').promises;
const { put } = require('@vercel/blob');
const env = require('../../../src/config/env');
const { storePurchaseItemImage } = require('../../../src/services/purchaseItemImageStorageService');

describe('purchaseItemImageStorageService (BUG-25 / PULSO-TASK-209)', () => {
    const validFile = {
        mimetype: 'image/png',
        size: 2048,
        buffer: Buffer.from('fake-png'),
    };

    const originalBlobToken = env.BLOB_READ_WRITE_TOKEN;
    const originalNodeEnv = env.NODE_ENV;
    const originalRender = process.env.RENDER;
    const originalRenderServiceId = process.env.RENDER_SERVICE_ID;
    const originalVercel = process.env.VERCEL;

    beforeEach(() => {
        fs.mkdir.mockResolvedValue(undefined);
        fs.writeFile.mockResolvedValue(undefined);
        put.mockResolvedValue({ url: 'https://blob.vercel-storage.com/compras/item-1-abc.png' });
        delete process.env.RENDER;
        delete process.env.RENDER_SERVICE_ID;
        delete process.env.VERCEL;
        env.BLOB_READ_WRITE_TOKEN = undefined;
        env.NODE_ENV = 'test';
    });

    afterEach(() => {
        env.BLOB_READ_WRITE_TOKEN = originalBlobToken;
        env.NODE_ENV = originalNodeEnv;
        if (originalRender === undefined) delete process.env.RENDER;
        else process.env.RENDER = originalRender;
        if (originalRenderServiceId === undefined) delete process.env.RENDER_SERVICE_ID;
        else process.env.RENDER_SERVICE_ID = originalRenderServiceId;
        if (originalVercel === undefined) delete process.env.VERCEL;
        else process.env.VERCEL = originalVercel;
    });

    it('envia para o Vercel Blob quando BLOB_READ_WRITE_TOKEN está configurado', async () => {
        env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_token_test';
        process.env.RENDER = 'true';
        env.NODE_ENV = 'production';

        const url = await storePurchaseItemImage('item-1', validFile);

        expect(url).toBe('https://blob.vercel-storage.com/compras/item-1-abc.png');
        expect(put).toHaveBeenCalledWith(
            'compras/item-1.png',
            validFile.buffer,
            expect.objectContaining({
                access: 'public',
                contentType: 'image/png',
                addRandomSuffix: true,
                token: 'vercel_blob_rw_token_test',
            })
        );
        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('recusa upload com 503 no Render (prod ou dev) quando BLOB_READ_WRITE_TOKEN não está configurado', async () => {
        process.env.RENDER = 'true';
        env.NODE_ENV = 'development';

        await expect(storePurchaseItemImage('item-1', validFile)).rejects.toMatchObject({
            statusCode: 503,
            message:
                'Upload de imagem indisponível: configure BLOB_READ_WRITE_TOKEN para armazenamento persistente',
        });

        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('recusa upload com 503 em NODE_ENV=production sem BLOB_READ_WRITE_TOKEN', async () => {
        env.NODE_ENV = 'production';

        await expect(storePurchaseItemImage('item-1', validFile)).rejects.toMatchObject({
            statusCode: 503,
            message:
                'Upload de imagem indisponível: configure BLOB_READ_WRITE_TOKEN para armazenamento persistente',
        });

        expect(fs.writeFile).not.toHaveBeenCalled();
    });

    it('mantém fallback em disco apenas em ambiente local de desenvolvimento/teste', async () => {
        const url = await storePurchaseItemImage('item-1', validFile);

        expect(url).toContain('/api/uploads/compras/item-1-');
        expect(url).toMatch(/\.png$/);
        expect(fs.writeFile).toHaveBeenCalledTimes(1);
    });
});
