/** Orientação para quem pede recuperação de senha e entra só com o Google (RF-309). */
const buildGoogleLoginEmailHtml = ({ loginUrl }) => `<!DOCTYPE html>
<html lang="pt-BR">
<body style="margin:0;padding:32px 16px;background:#F4F4F5;font-family:Inter,Arial,sans-serif;">
  <table role="presentation" align="center" cellpadding="0" cellspacing="0" width="100%" style="max-width:520px;background:#FFFFFF;border-radius:16px;border:1px solid #E4E4E7;">
    <tr>
      <td style="padding:32px;color:#52525B;font-size:15px;line-height:1.6;">
        <h1 style="margin:0 0 16px;font-size:22px;color:#18181B;">Você entra no <span style="color:#7C3AED;">Pulso</span> com o Google</h1>
        <p style="margin:0 0 16px;">Sua conta não tem senha, então não há o que recuperar. É só usar o botão do Google.</p>
        <p style="margin:0 0 16px;"><a href="${loginUrl}" style="color:#7C3AED;">Entrar com o Google</a></p>
        <p style="margin:0;">Se quiser, depois de entrar você cria uma senha em Meu Perfil. Se não foi você que pediu, pode ignorar este email.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

const buildGoogleLoginEmailText = ({ loginUrl }) =>
    `Sua conta Pulso entra com o Google e não tem senha para recuperar.\n\nEntre por aqui: ${loginUrl}\n\nSe não foi você que pediu, pode ignorar este email.`;

module.exports = { buildGoogleLoginEmailHtml, buildGoogleLoginEmailText };
