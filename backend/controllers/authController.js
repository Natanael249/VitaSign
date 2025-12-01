const User = require('../models/User');
const { sendRecoveryEmail } = require('../utils/emailSender');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register
exports.register = async (req, res) => {
    try {
        const { username, email, password, age, weight, height, emergencyContact, emergencyPhone } = req.body;
        if (!email || !password || !username) return res.status(400).json({ error: 'Faltan datos obligatorios' });

        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: 'El usuario ya existe' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            username,
            email,
            password: hashedPassword,
            age, weight, height, emergencyContact, emergencyPhone
        });
        await newUser.save();

        res.status(201).json({ message: 'Usuario registrado', userId: newUser._id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error en registro' });
    }
};

// Login
exports.login = async (req, res) => {
    try {
        console.log("Login intento:", req.body); // DEBUG LOG
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        console.log("Usuario encontrado:", user ? user.email : "No encontrado"); // DEBUG LOG

        if (!user) return res.status(401).json({ error: 'Credenciales inválidas (Usuario)' });

        const isMatch = await bcrypt.compare(password, user.password);
        console.log("Contraseña coincide:", isMatch); // DEBUG LOG

        if (!isMatch) return res.status(401).json({ error: 'Credenciales inválidas (Password)' });

        // Generate JWT
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({
            message: 'Login exitoso',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                emergencyPhone: user.emergencyPhone,
                emergencyContact: user.emergencyContact
            }
        });
    } catch (error) {
        console.error("Error en login:", error);
        res.status(500).json({ error: 'Error interno en login' });
    }
};

// Recover Password (Generate Code)
exports.recoverPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (typeof email !== 'string') return res.status(400).json({ error: 'Email inválido' });

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        user.resetPasswordToken = code;
        user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 mins
        await user.save();

        console.log(`[DEBUG] Código para ${email}: ${code}`);

        const sent = await sendRecoveryEmail(email, code);

        if (sent) {
            res.json({ message: 'Código enviado' });
        } else {
            res.status(500).json({ error: 'Error al enviar correo' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error en recuperación' });
    }
};

// Reset Password (Verify Code & Change)
exports.resetPassword = async (req, res) => {
    try {
        // Validation to prevent CastError
        if (typeof req.body.email !== 'string') {
            console.error("Error: Email no es string:", req.body.email);
            return res.status(400).json({ error: 'Formato de email inválido' });
        }

        const { email, code, newPassword } = req.body;

        const user = await User.findOne({
            email,
            resetPasswordToken: code,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) return res.status(400).json({ error: 'Código inválido o expirado' });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.json({ message: 'Contraseña actualizada' });
    } catch (error) {
        console.error("Error en resetPassword:", error);
        res.status(500).json({ error: 'Error al resetear contraseña' });
    }
};
