const Measurement = require('../models/Measurement');
const User = require('../models/User');

// Save Measurement
exports.saveMeasurement = async (req, res) => {
    try {
        const { userId, bpm } = req.body;
        if (!userId || !bpm) return res.status(400).json({ error: 'Faltan datos' });

        const status = (bpm > 120 || bpm < 50) ? 'Alerta' : 'Normal';

        const measurement = new Measurement({
            user: userId,
            bpm,
            status
        });
        await measurement.save();

        res.status(201).json({ message: 'Medición guardada', status, id: measurement._id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error guardando medición' });
    }
};

// Get Stats
exports.getStats = async (req, res) => {
    try {
        const { userId } = req.params;

        // Recent 20 measurements for line chart
        const recent = await Measurement.find({ user: userId })
            .sort({ date: -1 })
            .limit(20);

        // Weekly data (last 7 days)
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        const weeklyData = await Measurement.find({
            user: userId,
            date: { $gte: oneWeekAgo }
        });

        if (weeklyData.length === 0) {
            return res.json({
                recent: [],
                stats: { max: 0, min: 0, avg: 0 },
                history_weekly: []
            });
        }

        const bpms = weeklyData.map(m => m.bpm);
        const max = Math.max(...bpms);
        const min = Math.min(...bpms);
        const sum = bpms.reduce((a, b) => a + b, 0);
        const avg = (sum / bpms.length).toFixed(1);

        res.json({
            recent: recent.reverse(), // Send in chronological order for chart
            stats: { max, min, avg },
            history_weekly: weeklyData
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error obteniendo estadísticas' });
    }
};
