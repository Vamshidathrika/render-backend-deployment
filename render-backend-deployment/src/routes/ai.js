const express = require('express');
const GeminiAIService = require('../services/geminiAI');
const Decision = require('../models/Decision');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
const aiService = new GeminiAIService();

router.post('/analyze/:id', protect, async (req, res) => {
    try {
        const decision = await Decision.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!decision) {
            return res.status(404).json({ success: false, message: 'Decision not found' });
        }

        const analysis = await aiService.analyzeDecision(decision);

        res.json({
            success: true,
            data: { decisionId: decision._id, analysis }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.post('/suggest-criteria', protect, async (req, res) => {
    try {
        const { title, description } = req.body;
        const suggestions = await aiService.suggestCriteria(title, description);

        res.json({
            success: true,
            data: { suggestions }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

router.get('/health', async (req, res) => {
    res.json({
        success: true,
        data: {
            aiServiceActive: !!process.env.GEMINI_API_KEY,
            provider: 'Google Gemini 1.5 Flash'
        }
    });
});

module.exports = router;