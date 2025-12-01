const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS
    }
});

const sendRecoveryEmail = async (email, code) => {
    const mailOptions = {
        from: process.env.GMAIL_USER,
        to: email,
        subject: 'VitaSign - Código de Recuperación',
        text: `Tu código de recuperación es: ${code}\n\nÚsalo para restablecer tu contraseña.`
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Correo enviado a:', email, 'ID:', info.messageId);
        return true;
    } catch (error) {
        console.error('Error CRÍTICO enviando correo a:', email);
        console.error('Detalles:', error.message);
        console.log('---------------------------------------------------');
        console.log('⚠️ MODO FALLBACK (DEV): El correo falló.');
        console.log(`🔑 TU CÓDIGO DE RECUPERACIÓN ES: ${code}`);
        console.log('---------------------------------------------------');
        return true;
    }
};

module.exports = { sendRecoveryEmail };
