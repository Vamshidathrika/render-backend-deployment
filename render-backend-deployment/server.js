const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./src/routes/auth');
const decisionRoutes = require('./src/routes/decisions');
const aiRoutes = require('./src/routes/ai');
const { errorHandler, notFound } = require('./src/middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100
});
app.use('/api/', limiter);

// CORS
const corsOptions = {
    origin: [
        process.env.FRONTEND_URL,
        'http://localhost:3000',
        'https://*.netlify.app'
    ],
    credentials: true
};
app.use(cors(corsOptions));

app.use(express.json({ limit: '10mb' }));
app.use(morgan('combined'));

// Database connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ Database connection error:', error);
        process.exit(1);
    }
};
connectDB();

// Health check
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Smart Decision Assistant API with Gemini AI',
        services: {
            database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
            ai: process.env.GEMINI_API_KEY ? 'configured' : 'not configured'
        }
    });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/decisions', decisionRoutes);
app.use('/api/ai', aiRoutes);

app.get('/', (req, res) => {
    res.json({
        name: 'Smart Decision Assistant API',
        version: '1.0.0',
        description: 'AI-powered decision platform with Gemini integration'
    });
});

app.use('*', notFound);
app.use(errorHandler);

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🤖 AI: ${process.env.GEMINI_API_KEY ? 'Active' : 'Inactive'}`);
});

module.exports = app;