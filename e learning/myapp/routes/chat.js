
const express = require('express');
const { GoogleGenAI } = require('@google/genai');

const router = express.Router();

// Initialize Gemini
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

router.post('/', async (req, res) => {
    try {
        const { history } = req.body;

        // Validate history
        if (!Array.isArray(history) || history.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Invalid conversation history'
            });
        }

        // Validate messages
        const validHistory = history.filter(item =>
            item &&
            ['user', 'bot'].includes(item.role) &&
            typeof item.text === 'string' &&
            item.text.trim().length > 0
        );

        if (
            validHistory.length !== history.length ||
            validHistory[validHistory.length - 1].role !== 'user'
        ) {
            return res.status(400).json({
                success: false,
                error: 'Invalid message format'
            });
        }

        // Convert frontend history to Gemini format
        const contents = validHistory.map(item => ({
            role: item.role === 'bot' ? 'model' : 'user',
            parts: [{ text: item.text }]
        }));

        // Generate response with automatic retry
        let response;
        const retries = 3;

        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                response = await ai.models.generateContent({
                    model: 'gemini-3.5-flash-lite',
                    contents,
                    config: {
                        systemInstruction: `
                            You are the AI assistant for a Smart Education platform.
                            Help students understand subjects, solve academic doubts,
                            and prepare for exams. Give clear, student-friendly answers.
                        `
                    }
                });

                break;

            } catch (error) {
                const isTemporary =
                    error.status === 503 ||
                    error.status === 429 ||
                    error.status === 502;

                if (!isTemporary || attempt === retries) {
                    throw error;
                }

                console.log(
                    `Gemini temporarily unavailable. Retry ${attempt}/${retries}`
                );

                await new Promise(resolve =>
                    setTimeout(resolve, attempt * 2000)
                );
            }
        }

        const reply = response?.text;

        if (!reply) {
            throw new Error('Gemini returned an empty response');
        }

        return res.json({
            success: true,
            reply
        });

    } catch (error) {
        console.error('Gemini Chat Error:', error);

        return res.status(500).json({
            success: false,
            error: 'Unable to generate AI response. Please try again.'
        });
    }
});

module.exports = router;
