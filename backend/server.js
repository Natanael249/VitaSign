const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authController = require('./controllers/authController');
const measurementController = require('./controllers/measurementController');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// --- ROUTES ---

// Auth Routes
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.post('/api/auth/recover', authController.recoverPassword);
app.post('/api/auth/reset-password', authController.resetPassword);

// Measurement Routes
app.post('/api/measurements', measurementController.saveMeasurement);
app.get('/api/stats/:userId', measurementController.getStats);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
