const mongoose = require('mongoose');

const decisionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: String,
    framework: {
        type: String,
        enum: ['quick-choice', 'strategic-decision', 'group-decision', 'ai-assisted'],
        required: true
    },
    options: [{
        name: String,
        description: String
    }],
    criteria: [{
        name: String,
        description: String,
        weight: { type: Number, min: 1, max: 5 }
    }],
    scores: mongoose.Schema.Types.Mixed,
    results: {
        winner: {
            name: String,
            total: Number
        },
        confidence: Number,
        breakdown: Array
    },
    status: {
        type: String,
        enum: ['draft', 'completed'],
        default: 'draft'
    }
}, { timestamps: true });

decisionSchema.methods.calculateResults = function() {
    if (!this.options.length || !this.criteria.length || !this.scores) return null;

    const breakdown = [];
    this.options.forEach((option, optIndex) => {
        let total = 0;
        let weightSum = 0;

        this.criteria.forEach((criteria, critIndex) => {
            const score = this.scores[optIndex]?.[critIndex] || 0;
            total += score * criteria.weight;
            weightSum += criteria.weight;
        });

        breakdown.push({
            name: option.name,
            total: weightSum > 0 ? total / weightSum : 0
        });
    });

    breakdown.sort((a, b) => b.total - a.total);
    const confidence = breakdown.length > 1 ? 
        Math.min(95, Math.max(50, (breakdown[0].total - breakdown[1].total) * 25)) : 100;

    this.results = {
        winner: breakdown[0],
        confidence: Math.round(confidence),
        breakdown
    };

    return this.results;
};

module.exports = mongoose.model('Decision', decisionSchema);