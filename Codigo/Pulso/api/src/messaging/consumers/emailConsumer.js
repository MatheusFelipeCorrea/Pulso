const emailProvider = require('../../providers/emailProvider');

const TEMPLATES = Object.freeze({
    verification: 'sendVerificationEmail',
    'password-reset': 'sendPasswordResetEmail',
    'password-changed': 'sendPasswordChangedEmail',
    'google-login': 'sendGoogleLoginEmail',
});

const handleEmailEvent = async ({ template, email, token }) => {
    const send = emailProvider[TEMPLATES[template]];
    if (!send) throw new Error(`Template de e-mail desconhecido: ${template}`);
    await send(email, token);
};

module.exports = { handleEmailEvent, TEMPLATES };
