const multer = require('multer');
const AppError = require('../utils/appError');

const MAX_BYTES = 5 * 1024 * 1024;
const MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_BYTES, files: 1, fields: 2, fieldSize: 256, parts: 3 },
    fileFilter: (_req, file, cb) => {
        if (MIMES.has(file.mimetype)) {
            cb(null, true);
            return;
        }
        cb(new AppError('Formato inválido. Use JPG, PNG ou WEBP.', 400));
    },
});

/** Foto do cupom: fica só em memória (nunca vai para disco nem para o banco). */
const handleReceiptUpload = (req, res, next) => {
    upload.single('imagem')(req, res, (err) => {
        if (!err) {
            next();
            return;
        }
        if (err instanceof AppError) {
            next(err);
            return;
        }
        if (err.code === 'LIMIT_FILE_SIZE') {
            next(new AppError('A foto deve ter no máximo 5 MB', 400));
            return;
        }
        if (err instanceof multer.MulterError) {
            next(new AppError('Envie apenas uma foto do cupom', 400));
            return;
        }
        next(err);
    });
};

module.exports = { handleReceiptUpload };
