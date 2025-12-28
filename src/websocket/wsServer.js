const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const url = require('url');
const handleMessage = require('./wsHandler');

const setupWebSocket = (server) => {
    const wss = new WebSocket.Server({ server, path: '/ws' });

    wss.on('connection', (ws, req) => {
        // 1. Extract token from query parameter
        const parameters = url.parse(req.url, true);
        const token = parameters.query.token;

        if (!token) {
            ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'Unauthorized, token missing' } }));
            return ws.close();
        }

        // 2. Verify JWT
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            // 3. Attach user info
            ws.user = { userId: decoded.userId, role: decoded.role };
        } catch (err) {
            ws.send(JSON.stringify({ event: 'ERROR', data: { message: 'Unauthorized or invalid token' } }));
            return ws.close();
        }

        // 4. Handle messages
        ws.on('message', (message) => {
            handleMessage(ws, message, wss);
        });

        ws.on('error', console.error);
    });

    return wss;
};

module.exports = setupWebSocket;
