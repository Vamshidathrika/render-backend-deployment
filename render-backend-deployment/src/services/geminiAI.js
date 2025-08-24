const axios = require('axios');

class GeminiAIService {
    constructor() {
        this.apiKey = process.env.GEMINI_API_KEY;
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';
    }

    async generateContent(prompt) {
        if (!this.apiKey) {
            throw new Error('Gemini API key not configured');
        }

        try {
            const response = await axios.post(
                `${this.baseURL}?key=${this.apiKey}`,
                {
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 2048
                    }
                }
            );

            return response.data.candidates[0].content.parts[0].text;
        } catch (error) {
            throw new Error('AI service error: ' + error.message);
        }
    }

    async analyzeDecision(decision) {
        const prompt = `Analyze this decision: ${decision.title}. Return JSON with analysis, insights, recommendations, confidence (0-100), nextSteps.`;

        try {
            const response = await this.generateContent(prompt);
            return JSON.parse(response);
        } catch (error) {
            return {
                analysis: "AI analysis unavailable",
                insights: ["Review your criteria"],
                recommendations: "Consider additional factors",
                confidence: 75,
                nextSteps: ["Validate your scoring"]
            };
        }
    }

    async suggestCriteria(title, description) {
        const prompt = `Suggest 3-5 criteria for decision: "${title}". Return JSON array with name, description, weight (1-5).`;

        try {
            const response = await this.generateContent(prompt);
            return JSON.parse(response);
        } catch (error) {
            return [];
        }
    }
}

module.exports = GeminiAIService;