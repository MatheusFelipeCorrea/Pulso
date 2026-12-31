jest.mock('../../src/config/database', () => ({
    codigoUsoUnico: { create: jest.fn(), deleteMany: jest.fn() },
}));

const bcrypt = require('bcryptjs');
const prisma = require('../../src/config/database');
const AppError = require('../../src/utils/appError');
const logger = require('../../src/utils/logger');
const authService = require('../../src/services/authService');
const { authRepositoryMock, emailProviderMock } = require('../helpers/authMocks');
const { TERMOS_VERSAO } = require('../../src/constants/termos');
const { hashToken } = require('../../src/utils/tokenUtils');

/** Emails que não seguram a resposta saem depois dela. */
const emailsEmSegundoPlano = () => new Promise((resolve) => setImmediate(resolve));

const validPassword = 'Pulso@123';
const usuarioBase = {
    id: 'usr-1',
    nome: 'Matheus',
    email: 'teste@pulso.dev',
    senhaHash: null,
    verificado: true,
    provedorAuth: 'EMAIL',
    urlAvatar: null,
};

describe('authService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // PULSO-TASK-232: simula a PK de `codigos_uso_unico` (segunda gravação => P2002)
        const chavesUsadas = new Set();
        prisma.codigoUsoUnico.create.mockImplementation(async ({ data }) => {
            if (chavesUsadas.has(data.chave)) {
                throw Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
            }
            chavesUsadas.add(data.chave);
            return data;
        });
        prisma.codigoUsoUnico.deleteMany.mockResolvedValue({ count: 0 });
    });

    describe('registerUser', () => {
        it('rejeita senhas que não conferem', async () => {
            await expect(
                authService.registerUser({
                    nome: 'Teste',
                    email: 'a@b.com',
                    senha: validPassword,
                    confirmarSenha: 'Outra@123',
                })
            ).rejects.toMatchObject({ statusCode: 400, message: 'As senhas não conferem.' });
        });

        it('rejeita senha fraca', async () => {
            await expect(
                authService.registerUser({
                    nome: 'Teste',
                    email: 'a@b.com',
                    senha: 'fraca',
                    confirmarSenha: 'fraca',
                })
            ).rejects.toMatchObject({ statusCode: 400 });
        });

        it('rejeita email duplicado', async () => {
            authRepositoryMock.findByEmail.mockResolvedValue({ id: 'existing' });

            await expect(
                authService.registerUser({
                    nome: 'Teste',
                    email: 'a@b.com',
                    senha: validPassword,
                    confirmarSenha: validPassword,
                })
            ).rejects.toMatchObject({ statusCode: 409 });
        });

        it('cadastra, envia email e retorna mensagem de sucesso', async () => {
            authRepositoryMock.findByEmail.mockResolvedValue(null);
            authRepositoryMock.createUser.mockResolvedValue({ id: 'new-user', email: 'a@b.com' });
            emailProviderMock.sendVerificationEmail.mockResolvedValue(undefined);

            const result = await authService.registerUser({
                nome: 'Teste',
                email: 'A@B.com',
                senha: validPassword,
                confirmarSenha: validPassword,
            });

            expect(authRepositoryMock.createUser).toHaveBeenCalledTimes(1);
            const [dados] = authRepositoryMock.createUser.mock.calls[0];
            const token = emailProviderMock.sendVerificationEmail.mock.calls[0][1];
            expect(dados.tokenVerificacaoEmail).toBe(hashToken(token));
            expect(dados).toMatchObject({ termosVersao: TERMOS_VERSAO, termosAceitosEm: expect.any(Date) });
            expect(emailProviderMock.sendVerificationEmail).toHaveBeenCalledTimes(1);
            expect(result.message).toContain('Cadastro realizado');
            expect(result.email).toBe('a@b.com');
        });

        it('mantém usuário se envio de email falhar', async () => {
            authRepositoryMock.findByEmail.mockResolvedValue(null);
            authRepositoryMock.createUser.mockResolvedValue({ id: 'new-user', email: 'a@b.com' });
            emailProviderMock.sendVerificationEmail.mockRejectedValue(new Error('SMTP down'));

            const result = await authService.registerUser({
                nome: 'Teste',
                email: 'a@b.com',
                senha: validPassword,
                confirmarSenha: validPassword,
            });

            expect(authRepositoryMock.deleteUser).not.toHaveBeenCalled();
            expect(result.emailPendente).toBe(true);
            expect(result.email).toBe('a@b.com');
        });
    });

    describe('verifyEmail', () => {
        it('rejeita token inválido', async () => {
            authRepositoryMock.findByVerificationToken.mockResolvedValue(null);

            await expect(authService.verifyEmail('token-invalido')).rejects.toMatchObject({
                statusCode: 400,
            });
        });

        it('retorna alreadyVerified quando email já foi confirmado', async () => {
            authRepositoryMock.findByVerificationToken.mockResolvedValue({
                id: '1',
                verificado: true,
            });

            const result = await authService.verifyEmail('token');

            expect(result.alreadyVerified).toBe(true);
        });

        it('rejeita token expirado', async () => {
            authRepositoryMock.findByVerificationToken.mockResolvedValue({
                id: '1',
                verificado: false,
                tokenVerificacaoExpira: new Date(Date.now() - 1000),
            });

            await expect(authService.verifyEmail('token')).rejects.toMatchObject({
                statusCode: 400,
            });
        });

        it('marca usuário como verificado', async () => {
            authRepositoryMock.findByVerificationToken.mockResolvedValue({
                id: '1',
                verificado: false,
                tokenVerificacaoExpira: new Date(Date.now() + 60_000),
            });

            const result = await authService.verifyEmail('token');

            expect(authRepositoryMock.updateUser).toHaveBeenCalledWith('1', {
                verificado: true,
                tokenVerificacaoEmail: null,
                tokenVerificacaoExpira: null,
            });
            expect(result.verified).toBe(true);
        });
    });

    describe('loginUser', () => {
        it('bloqueia login de email não verificado quando a senha está correta', async () => {
            const hash = await bcrypt.hash(validPassword, 10);
            authRepositoryMock.findByEmail.mockResolvedValue({
                ...usuarioBase,
                senhaHash: hash,
                verificado: false,
            });

            await expect(
                authService.loginUser({ email: usuarioBase.email, senha: validPassword })
            ).rejects.toMatchObject({ statusCode: 403 });
        });

        it('rejeita com 401 antes de revelar email não verificado quando a senha está incorreta', async () => {
            const hash = await bcrypt.hash(validPassword, 10);
            authRepositoryMock.findByEmail.mockResolvedValue({
                ...usuarioBase,
                senhaHash: hash,
                verificado: false,
            });

            await expect(
                authService.loginUser({ email: usuarioBase.email, senha: 'Errada@123' })
            ).rejects.toMatchObject({ statusCode: 401, message: 'Email ou senha incorretos.' });
        });

        it('rejeita credenciais inválidas', async () => {
            const hash = await bcrypt.hash(validPassword, 10);
            authRepositoryMock.findByEmail.mockResolvedValue({
                ...usuarioBase,
                senhaHash: hash,
            });

            await expect(
                authService.loginUser({ email: usuarioBase.email, senha: 'Errada@123' })
            ).rejects.toMatchObject({ statusCode: 401 });
        });

        it('procura só pelo email, nunca pelo nome', async () => {
            authRepositoryMock.findByEmail.mockResolvedValue(null);

            await expect(
                authService.loginUser({ email: ' Matheus ', senha: validPassword })
            ).rejects.toMatchObject({ statusCode: 401 });
            expect(authRepositoryMock.findByEmail).toHaveBeenCalledWith('matheus');
        });

        it('autentica usuário verificado e emite tokens', async () => {
            const hash = await bcrypt.hash(validPassword, 10);
            authRepositoryMock.findByEmail.mockResolvedValue({
                ...usuarioBase,
                senhaHash: hash,
            });
            authRepositoryMock.createRefreshToken.mockResolvedValue({ id: 'rt-1' });

            const result = await authService.loginUser({
                email: usuarioBase.email,
                senha: validPassword,
                lembrarMe: true,
            });

            expect(result.accessToken).toBeTruthy();
            expect(result.refreshToken).toBeTruthy();
            expect(result.user.email).toBe(usuarioBase.email);
            expect(authRepositoryMock.createRefreshToken).toHaveBeenCalledTimes(1);
        });
    });

    describe('refreshAccessToken', () => {
        it('rejeita refresh token inexistente', async () => {
            authRepositoryMock.findRefreshToken.mockResolvedValue(null);

            await expect(authService.refreshAccessToken('rt-desconhecido')).rejects.toMatchObject({
                statusCode: 401,
            });
        });

        it('rejeita refresh token expirado', async () => {
            authRepositoryMock.findRefreshToken.mockResolvedValue({
                revogado: false,
                expiraEm: new Date(Date.now() - 1000),
                usuarioId: 'usr-1',
            });

            await expect(authService.refreshAccessToken('rt')).rejects.toMatchObject({
                statusCode: 401,
            });
        });

        it('rejeita refresh token já revogado e revoga toda a sessão do usuário (proteção contra reuse)', async () => {
            authRepositoryMock.findRefreshToken.mockResolvedValue({
                revogado: true,
                expiraEm: new Date(Date.now() + 60_000),
                usuarioId: 'usr-1',
            });

            await expect(authService.refreshAccessToken('rt')).rejects.toMatchObject({
                statusCode: 401,
            });
            expect(authRepositoryMock.revokeAllRefreshTokensForUser).toHaveBeenCalledWith('usr-1');
        });

        it('emite novo access token e rotaciona o refresh token (single-use)', async () => {
            const expiraEm = new Date(Date.now() + 60_000);
            authRepositoryMock.findRefreshToken.mockResolvedValue({
                revogado: false,
                expiraEm,
                usuarioId: usuarioBase.id,
            });
            authRepositoryMock.findById.mockResolvedValue(usuarioBase);
            authRepositoryMock.revokeRefreshToken.mockResolvedValue({ usuarioId: usuarioBase.id });

            const result = await authService.refreshAccessToken('rt-valido');

            expect(result.accessToken).toBeTruthy();
            expect(result.refreshToken).toBeTruthy();
            expect(result.refreshToken).not.toBe('rt-valido');
            expect(authRepositoryMock.revokeRefreshToken).toHaveBeenCalledWith('rt-valido');
            expect(authRepositoryMock.createRefreshToken).toHaveBeenCalledWith(
                expect.objectContaining({ usuarioId: usuarioBase.id, expiraEm })
            );
        });
    });

    describe('refreshAccessToken com sessão encerrada no meio', () => {
        it('não cria token novo quando o atual já não existe', async () => {
            authRepositoryMock.findRefreshToken.mockResolvedValue({
                revogado: false,
                expiraEm: new Date(Date.now() + 60_000),
                usuarioId: usuarioBase.id,
            });
            authRepositoryMock.findById.mockResolvedValue(usuarioBase);
            authRepositoryMock.revokeRefreshToken.mockResolvedValue(null);
            authRepositoryMock.createRefreshToken.mockClear();

            await expect(authService.refreshAccessToken('rt')).rejects.toMatchObject({ statusCode: 401 });
            expect(authRepositoryMock.createRefreshToken).not.toHaveBeenCalled();
        });
    });

    describe('resendVerificationEmail', () => {
        const pendente = { id: 'usr-2', email: 'pending@pulso.dev', verificado: false, provedorAuth: 'EMAIL' };

        it.each([
            ['email sem conta', null],
            ['conta já confirmada', { ...pendente, verificado: true }],
            ['conta do Google', { ...pendente, provedorAuth: 'GOOGLE' }],
        ])('responde igual e não envia nada: %s', async (_caso, usuario) => {
            authRepositoryMock.findByEmail.mockResolvedValueOnce(pendente);
            const esperado = await authService.resendVerificationEmail('pending@pulso.dev');
            await emailsEmSegundoPlano();
            emailProviderMock.sendVerificationEmail.mockClear();

            authRepositoryMock.findByEmail.mockResolvedValueOnce(usuario);
            const result = await authService.resendVerificationEmail('pending@pulso.dev');
            await emailsEmSegundoPlano();

            expect(result).toEqual(esperado);
            expect(emailProviderMock.sendVerificationEmail).not.toHaveBeenCalled();
        });

        it('envia o link e guarda só o resumo do token', async () => {
            authRepositoryMock.findByEmail.mockResolvedValue(pendente);

            await authService.resendVerificationEmail(' Pending@Pulso.dev ');
            await emailsEmSegundoPlano();

            const [destino, token] = emailProviderMock.sendVerificationEmail.mock.calls[0];
            const [id, dados] = authRepositoryMock.updateUser.mock.calls[0];
            expect(destino).toBe('pending@pulso.dev');
            expect(id).toBe('usr-2');
            expect(dados.tokenVerificacaoEmail).toBe(hashToken(token));
            expect(dados.tokenVerificacaoEmail).not.toBe(token);
        });

        it('não muda a resposta quando o envio falha', async () => {
            authRepositoryMock.findByEmail.mockResolvedValue(pendente);
            emailProviderMock.sendVerificationEmail.mockRejectedValue(new Error('SMTP indisponível'));

            await expect(authService.resendVerificationEmail('pending@pulso.dev')).resolves.toMatchObject({
                email: 'pending@pulso.dev',
            });
            await emailsEmSegundoPlano();
            expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('p***@pulso.dev'));
        });
    });

    describe('requestPasswordReset', () => {
        it('não revela se email existe (usuário inexistente)', async () => {
            authRepositoryMock.findByEmail.mockResolvedValue(null);

            const result = await authService.requestPasswordReset('nao@existe.com');

            expect(result.message).toContain('Email de recuperação enviado');
            expect(emailProviderMock.sendPasswordResetEmail).not.toHaveBeenCalled();
        });

        it('gera token e envia email para conta com senha', async () => {
            authRepositoryMock.findByEmail.mockResolvedValue({
                ...usuarioBase,
                senhaHash: 'hash',
            });
            emailProviderMock.sendPasswordResetEmail.mockResolvedValue(undefined);

            const result = await authService.requestPasswordReset(usuarioBase.email);
            await emailsEmSegundoPlano();

            const token = emailProviderMock.sendPasswordResetEmail.mock.calls[0][1];
            expect(authRepositoryMock.updateUser.mock.calls[0][1].tokenResetSenha).toBe(hashToken(token));
            expect(emailProviderMock.sendPasswordResetEmail).toHaveBeenCalledTimes(1);
            expect(result.email).toMatch(/^t\*\*\*@/);
        });

        it('orienta a conta que só entra com o Google, com a mesma resposta', async () => {
            authRepositoryMock.findByEmail.mockResolvedValue({ ...usuarioBase, googleId: 'g-1', provedorAuth: 'GOOGLE' });

            const result = await authService.requestPasswordReset(usuarioBase.email);
            await emailsEmSegundoPlano();

            expect(result.message).toBe('Email de recuperação enviado.');
            expect(emailProviderMock.sendGoogleLoginEmail).toHaveBeenCalledWith(usuarioBase.email, undefined);
            expect(authRepositoryMock.updateUser).not.toHaveBeenCalled();
        });

        it('mantém resposta genérica e registra log quando o envio do email falha', async () => {
            const warnSpy = jest.spyOn(logger, 'warn').mockImplementation(() => {});
            authRepositoryMock.findByEmail.mockResolvedValue({
                ...usuarioBase,
                senhaHash: 'hash',
            });
            emailProviderMock.sendPasswordResetEmail.mockRejectedValue(new Error('SMTP indisponível'));

            const result = await authService.requestPasswordReset(usuarioBase.email);
            await emailsEmSegundoPlano();

            expect(result).toEqual({
                message: 'Email de recuperação enviado.',
                email: 't***@pulso.dev',
            });
            expect(warnSpy).toHaveBeenCalledWith(
                expect.stringContaining('Falha ao enviar email de recuperação')
            );
            warnSpy.mockRestore();
        });
    });

    describe('validateResetToken', () => {
        it('retorna email mascarado quando o token é válido', async () => {
            authRepositoryMock.findByResetToken.mockResolvedValue({
                id: 'usr-1',
                email: 'matheus@gmail.com',
                tokenResetExpira: new Date(Date.now() + 60_000),
            });

            const result = await authService.validateResetToken('token-valido');

            expect(result).toEqual({
                valid: true,
                email: 'm***@gmail.com',
            });
            expect(result.email).not.toContain('matheus');
        });

        it('rejeita token inexistente ou expirado', async () => {
            authRepositoryMock.findByResetToken.mockResolvedValue(null);

            await expect(authService.validateResetToken('invalido')).rejects.toMatchObject({
                statusCode: 400,
                message: 'Token inválido ou expirado.',
            });
        });
    });

    describe('resetPassword', () => {
        it('rejeita token expirado', async () => {
            authRepositoryMock.findByResetToken.mockResolvedValue({
                id: '1',
                tokenResetExpira: new Date(Date.now() - 1000),
            });

            await expect(
                authService.resetPassword('token', {
                    senha: validPassword,
                    confirmarSenha: validPassword,
                })
            ).rejects.toMatchObject({ statusCode: 400 });
        });

        it('atualiza senha, limpa token e revoga sessões', async () => {
            authRepositoryMock.findByResetToken.mockResolvedValue({
                id: '1',
                email: usuarioBase.email,
                tokenResetExpira: new Date(Date.now() + 60_000),
            });

            const result = await authService.resetPassword('token', {
                senha: validPassword,
                confirmarSenha: validPassword,
            });

            expect(authRepositoryMock.updateUser).toHaveBeenCalledWith(
                '1',
                expect.objectContaining({
                    tokenResetSenha: null,
                    tokenResetExpira: null,
                })
            );
            expect(authRepositoryMock.revokeAllRefreshTokensForUser).toHaveBeenCalledWith('1');
            expect(result.message).toContain('Senha alterada');
            expect(emailProviderMock.sendPasswordChangedEmail).toHaveBeenCalledWith(usuarioBase.email, undefined);
        });
    });

    describe('authenticateGoogle', () => {
        it('rejeita perfil sem email', async () => {
            await expect(
                authService.authenticateGoogle({ id: 'g-1', emails: [] })
            ).rejects.toMatchObject({ statusCode: 400 });
        });

        it('rejeita email já cadastrado com senha', async () => {
            authRepositoryMock.findByGoogleId.mockResolvedValue(null);
            authRepositoryMock.findByEmail.mockResolvedValue({
                ...usuarioBase,
                provedorAuth: 'EMAIL',
            });

            await expect(
                authService.authenticateGoogle({
                    id: 'g-1',
                    emails: [{ value: usuarioBase.email }],
                    displayName: 'Google User',
                })
            ).rejects.toMatchObject({ statusCode: 409 });
        });

        it('assume o cadastro nunca confirmado e descarta o que foi criado antes', async () => {
            authRepositoryMock.findByGoogleId.mockResolvedValue(null);
            authRepositoryMock.findByEmail.mockResolvedValue({
                ...usuarioBase,
                nome: 'Outra pessoa',
                senhaHash: 'senha-de-quem-nao-provou',
                verificado: false,
            });
            authRepositoryMock.updateUser.mockImplementation(async (_id, dados) => dados);

            const result = await authService.authenticateGoogle({
                id: 'g-1',
                emails: [{ value: usuarioBase.email }],
                displayName: 'Dono do email',
            });

            expect(authRepositoryMock.revokeAllRefreshTokensForUser).toHaveBeenCalledWith(usuarioBase.id);
            expect(result).toMatchObject({
                googleId: 'g-1',
                provedorAuth: 'GOOGLE',
                verificado: true,
                nome: 'Dono do email',
                senhaHash: null,
                tokenVerificacaoEmail: null,
                tokenResetSenha: null,
                termosVersao: null,
            });
        });

        it('recusa email que o próprio Google não confirmou', async () => {
            await expect(
                authService.authenticateGoogle({ id: 'g-1', emails: [{ value: usuarioBase.email, verified: false }] })
            ).rejects.toMatchObject({ statusCode: 400 });
            expect(authRepositoryMock.findByGoogleId).not.toHaveBeenCalled();
        });

        it('retorna usuário existente por googleId', async () => {
            authRepositoryMock.findByGoogleId.mockResolvedValue({
                ...usuarioBase,
                googleId: 'g-1',
                provedorAuth: 'GOOGLE',
            });

            const result = await authService.authenticateGoogle({
                id: 'g-1',
                emails: [{ value: usuarioBase.email }],
                displayName: 'Google User',
            });

            expect(result.googleId).toBe('g-1');
            expect(authRepositoryMock.createUser).not.toHaveBeenCalled();
        });

        it('marca verificado quando googleId existe mas email pendente', async () => {
            authRepositoryMock.findByGoogleId.mockResolvedValue({
                ...usuarioBase,
                verificado: false,
                googleId: 'g-1',
            });
            authRepositoryMock.updateUser.mockResolvedValue({
                ...usuarioBase,
                verificado: true,
            });

            await authService.authenticateGoogle({
                id: 'g-1',
                emails: [{ value: usuarioBase.email }],
            });

            expect(authRepositoryMock.updateUser).toHaveBeenCalledWith(
                usuarioBase.id,
                expect.objectContaining({ verificado: true })
            );
        });

        it('cria novo usuário google quando email não existe', async () => {
            authRepositoryMock.findByGoogleId.mockResolvedValue(null);
            authRepositoryMock.findByEmail.mockResolvedValue(null);
            authRepositoryMock.createUser.mockResolvedValue({
                id: 'new-google',
                email: 'new@pulso.dev',
                googleId: 'g-new',
            });

            const result = await authService.authenticateGoogle({
                id: 'g-new',
                emails: [{ value: 'new@pulso.dev' }],
                displayName: 'Novo Google',
                photos: [{ value: 'https://avatar.test/a.png' }],
            });

            expect(authRepositoryMock.createUser).toHaveBeenCalled();
            expect(result.id).toBe('new-google');
        });
    });

    describe('buildGoogleCallbackRedirect', () => {
        it('monta URL de sucesso com token de exchange', async () => {
            const url = await authService.buildGoogleCallbackRedirect({
                id: usuarioBase.id,
                email: usuarioBase.email,
                nome: usuarioBase.nome,
            });

            expect(url).toContain('/auth/callback');
            expect(url).toContain('exchange=');
        });

        it('monta URL de erro com mensagem', () => {
            const url = authService.buildGoogleErrorRedirect(new AppError('Conta inválida', 400));
            expect(url).toContain('google_auth_failed');
            expect(url).toContain('message=Conta');
        });
    });

    describe('exchangeOAuthSession', () => {
        it('permite trocar o código OAuth uma única vez e rejeita reuso com 401', async () => {
            authRepositoryMock.findById.mockResolvedValue(usuarioBase);
            authRepositoryMock.createRefreshToken.mockResolvedValue({ id: 'rt-oauth-1' });

            const redirectUrl = await authService.buildGoogleCallbackRedirect(usuarioBase);
            const exchange = new URL(redirectUrl).searchParams.get('exchange');

            const firstResult = await authService.exchangeOAuthSession(exchange);
            expect(firstResult.accessToken).toBeTruthy();
            expect(firstResult.user.id).toBe(usuarioBase.id);

            await expect(authService.exchangeOAuthSession(exchange)).rejects.toMatchObject({
                statusCode: 401,
            });
            expect(authRepositoryMock.createRefreshToken).toHaveBeenCalledTimes(1);
        });

        it('rejeita segunda tentativa concorrente com o mesmo código OAuth', async () => {
            authRepositoryMock.findById.mockResolvedValue(usuarioBase);
            authRepositoryMock.createRefreshToken.mockResolvedValue({ id: 'rt-oauth-2' });

            const redirectUrl = await authService.buildGoogleCallbackRedirect(usuarioBase);
            const exchange = new URL(redirectUrl).searchParams.get('exchange');

            const results = await Promise.allSettled([
                authService.exchangeOAuthSession(exchange),
                authService.exchangeOAuthSession(exchange),
            ]);

            const fulfilled = results.filter((r) => r.status === 'fulfilled');
            const rejected = results.filter((r) => r.status === 'rejected');

            expect(fulfilled).toHaveLength(1);
            expect(rejected).toHaveLength(1);
            expect(rejected[0].reason).toMatchObject({ statusCode: 401 });
        });

        it('rejeita com 401 o código já trocado em outra instância (P2002 no banco) sem emitir sessão', async () => {
            authRepositoryMock.findById.mockResolvedValue(usuarioBase);
            const redirectUrl = await authService.buildGoogleCallbackRedirect(usuarioBase);
            const exchange = new URL(redirectUrl).searchParams.get('exchange');
            prisma.codigoUsoUnico.create.mockRejectedValueOnce(
                Object.assign(new Error('Unique constraint failed'), { code: 'P2002' })
            );

            await expect(authService.exchangeOAuthSession(exchange)).rejects.toMatchObject({
                statusCode: 401,
            });
            expect(authRepositoryMock.createRefreshToken).not.toHaveBeenCalled();

            const { data } = prisma.codigoUsoUnico.create.mock.calls[0][0];
            expect(data.tipo).toBe('oauth_exchange');
            expect(data.chave).toMatch(/^[a-f0-9]{64}$/);
            expect(JSON.stringify(data)).not.toContain(exchange);
        });

        it('mantém o login funcionando com o banco de uso único fora do ar (fallback em memória)', async () => {
            authRepositoryMock.findById.mockResolvedValue(usuarioBase);
            authRepositoryMock.createRefreshToken.mockResolvedValue({ id: 'rt-oauth-3' });
            prisma.codigoUsoUnico.create.mockRejectedValue(new Error('Connection terminated'));

            const redirectUrl = await authService.buildGoogleCallbackRedirect(usuarioBase);
            const exchange = new URL(redirectUrl).searchParams.get('exchange');

            const result = await authService.exchangeOAuthSession(exchange);
            expect(result.accessToken).toBeTruthy();
            expect(logger.warn).toHaveBeenCalled();

            await expect(authService.exchangeOAuthSession(exchange)).rejects.toMatchObject({
                statusCode: 401,
            });
        });
    });

    describe('logoutUser', () => {
        it('revoga refresh token e retorna mensagem', async () => {
            authRepositoryMock.revokeRefreshToken.mockResolvedValue({ count: 1 });

            const result = await authService.logoutUser('refresh-token-1');

            expect(authRepositoryMock.revokeRefreshToken).toHaveBeenCalledWith('refresh-token-1');
            expect(result).toEqual({ message: 'Logout realizado com sucesso.' });
        });
    });

    describe('getAuthenticatedUser', () => {
        it('rejeita quando usuário não existe', async () => {
            authRepositoryMock.findById.mockResolvedValue(null);

            await expect(authService.getAuthenticatedUser('missing')).rejects.toMatchObject({
                statusCode: 404,
            });
        });

        it('retorna usuário formatado com regras de VT', async () => {
            authRepositoryMock.findById.mockResolvedValue({
                id: 'usr-77',
                nome: 'Ana',
                email: 'ana@pulso.dev',
                urlAvatar: null,
                configuracoes: {
                    modoUso: 'PJ',
                    vtHabilitado: true,
                    valorPadraoPassagem: '4.8',
                },
            });

            const result = await authService.getAuthenticatedUser('usr-77');

            expect(result).toEqual({
                id: 'usr-77',
                nome: 'Ana',
                email: 'ana@pulso.dev',
                urlAvatar: null,
                modoUso: 'PJ',
                vtHabilitado: true,
                termosPendentes: true,
                valorPadraoPassagem: '4.80',
            });
        });
    });

    describe('aceitarTermos', () => {
        it('grava data e versão e deixa de pedir', async () => {
            authRepositoryMock.findById.mockResolvedValue({ ...usuarioBase, termosVersao: TERMOS_VERSAO });

            const user = await authService.aceitarTermos(usuarioBase.id);

            expect(authRepositoryMock.updateUser).toHaveBeenCalledWith(usuarioBase.id, {
                termosVersao: TERMOS_VERSAO,
                termosAceitosEm: expect.any(Date),
            });
            expect(user.termosPendentes).toBe(false);
        });
    });
});
