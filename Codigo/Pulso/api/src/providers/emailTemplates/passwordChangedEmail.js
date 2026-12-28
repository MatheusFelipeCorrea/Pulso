/** Aviso curto de senha alterada ou criada (PULSO-FEAT-122). */
const buildPasswordChangedEmailHtml = ({ recoveryUrl }) => `<!DOCTYPE html>
<html lang="pt-BR">
<body style="margin:0;padding:32px 16px;background:#F4F4F5;font-family:Inter,Arial,sans-serif;">
  <table role="presentation" align="center" cellpadding="0" cellspacing="0" width="100%" style="max-width:520px;background:#FFFFFF;border-radius:16px;border:1px solid #E4E4E7;">
    <tr>
      <td style="padding:32px;color:#52525B;font-size:15px;line-height:1.6;">
        <h1 style="margin:0 0 16px;font-size:22px;color:#18181B;">Sua senha do <span style="color:#7C3AED;">Pulso</span> mudou</h1>
        <p style="margin:0 0 16px;">A senha da sua conta acabou de ser definida ou alterada.</p>
        <p style="margin:0;">Se não foi você, <a href="${recoveryUrl}" style="color:#7C3AED;">redefina a senha agora</a>.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

const buildPasswordChangedEmailText = ({ recoveryUrl }) =>
    `A senha da sua conta Pulso acabou de ser definida ou alterada.\n\nSe não foi você, redefina agora: ${recoveryUrl}`;

module.exports = { buildPasswordChangedEmailHtml, buildPasswordChangedEmailText };
