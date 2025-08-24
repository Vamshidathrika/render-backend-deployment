const express = require('express');
const Decision = require('../models/Decision');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res) => {
    try {
        const decisions = await Decision.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: decisions });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/', protect, async (req, res) => {
    try {
        req.body.userId = req.user.id;
        const decision = await Decision.create(req.body);
        res.status(201).json({ success: true, data: decision });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/:id', protect, async (req, res) => {
    try {
        const decision = await Decision.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!decision) {
            return res.status(404).json({ success: false, message: 'Decision not found' });
        }

        res.json({ success: true, data: decision });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/:id/calculate', protect, async (req, res) => {
    try {
        const decision = await Decision.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!decision) {
            return res.status(404).json({ success: false, message: 'Decision not found' });
        }

        if (req.body.scores) {
            decision.scores = req.body.scores;
        }

        const results = decision.calculateResults();
        await decision.save();

        res.json({ success: true, data: { decision, results } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;