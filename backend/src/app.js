
const cors = require('cors');
const express = require('express');

const transactionRoutes = require('./routes/transactionRoutes');
const authRoutes = require('./routes/auth');

const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const sequelize = require('./config/database');

const app = express();

const allowedOrigins = (
    process.env.FRONTEND_URL ||
    'http://localhost:5173,http://localhost:5000'
)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Origin не разрешён политикой CORS'));
    },
    credentials: true
}));

app.use(express.json());

// Проверка доступности backend и подключения к PostgreSQL
app.get('/health', async (req, res) => {
    try {
        await sequelize.authenticate();

        return res.status(200).json({
            status: 'ok',
            database: 'connected'
        });
    } catch (error) {
        console.error('[HEALTH] Ошибка подключения к базе данных:', error.message);

        return res.status(503).json({
            status: 'error',
            database: 'disconnected'
        });
    }
});

app.use('/auth', authRoutes);

app.get('/', (req, res) => {
    res.status(200).json({
        message: 'Financial Analytics API',
        version: '1.0.0'
    });
});

app.use('/api/transactions', transactionRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
