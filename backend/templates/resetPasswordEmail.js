const resetPasswordEmailTemplate = (firstName, resetLink) => {
    return `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {
                font-family: Arial, sans-serif;
                background-color: #f4f4f4;
                margin: 0;
                padding: 0;
            }
            .container {
                max-width: 600px;
                margin: 20px auto;
                background-color: white;
                padding: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .header {
                text-align: center;
                color: #333;
                margin-bottom: 20px;
            }
            .header h1 {
                margin: 0;
                color: #667eea;
            }
            .content {
                color: #555;
                line-height: 1.6;
                margin-bottom: 20px;
            }
            .button {
                display: inline-block;
                background-color: #667eea;
                color: white;
                padding: 12px 30px;
                text-decoration: none;
                border-radius: 4px;
                margin: 20px 0;
                font-weight: bold;
            }
            .button:hover {
                background-color: #506be7;
            }
            .footer {
                border-top: 1px solid #eee;
                padding-top: 20px;
                font-size: 12px;
                color: #999;
                text-align: center;
            }
            .warning {
                background-color: #fff3cd;
                border: 1px solid #ffc107;
                padding: 10px;
                border-radius: 4px;
                margin-top: 20px;
                font-size: 13px;
                color: #856404;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🍽️ Yamal AlShame</h1>
                <h2>Réinitialisation de mot de passe</h2>
            </div>

            <div class="content">
                <p>Bonjour ${firstName},</p>
                
                <p>Vous avez demandé la réinitialisation de votre mot de passe. 
                Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe.</p>
                
                <center>
                    <a href="${resetLink}" class="button">Réinitialiser mon mot de passe</a>
                </center>

                <p>Ou copiez-collez ce lien dans votre navigateur:</p>
                <p style="word-break: break-all; background-color: #f5f5f5; padding: 10px; border-radius: 4px;">
                    ${resetLink}
                </p>

                <div class="warning">
                    ⚠️ <strong>Important:</strong> Ce lien expire dans 30 minutes.
                </div>

                <p>Si vous n'avez pas demandé cette réinitialisation, ignorez simplement cet email.</p>
            </div>

            <div class="footer">
                <p>© 2025 Yamal AlShame. Tous droits réservés.</p>
                <p>Cet email a été envoyé à votre adresse de compte.</p>
            </div>
        </div>
    </body>
    </html>
    `;
};

module.exports = resetPasswordEmailTemplate;