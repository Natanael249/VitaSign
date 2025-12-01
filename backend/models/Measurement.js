const mongoose = require('mongoose');

const MeasurementSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    bpm: { type: Number, required: true },
    status: {
        type: String,
        enum: ['Normal', 'Alerta'],
        default: 'Normal'
    },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Measurement', MeasurementSchema);
