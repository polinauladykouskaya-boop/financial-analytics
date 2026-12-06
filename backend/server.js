
require('dotenv').config();

const Sentry = require('@sentry/node');

if (process.env.GLITCHTIP_DSN) {
    Sentry.init({
        dsn: process.env.GLITCHTIP_DSN,
        environment: process.env.NODE_ENV || 'development',
        tracesSampleRate: 0,
    });
}

const http = require('http');
const app = require('./src/app');

const createSocketServer = require('./src/sockets/socketServer');

const PORT = process.env.PORT || 3000;

const httpServer = http.createServer(app);

const io = createSocketServer(httpServer);

httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`HTTP server running on port ${PORT}`);
    console.log('Socket.IO server is ready.');

    if (process.env.GLITCHTIP_DSN) {
        console.log('GlitchTip monitoring is enabled.');
    } else {
        console.log('GlitchTip monitoring is disabled: DSN is not configured.');
    }
});

const shutdown = (signal) => {
    console.log(`[SERVER] Received ${signal}. Shutting down...`);

    io.close(() => {
        httpServer.close(() => {
            console.log('[SERVER] Server stopped.');
            process.exit(0);
        });
    });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
