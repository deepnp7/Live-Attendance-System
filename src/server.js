require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const setupWebSocket = require('./websocket/wsServer');

const PORT = process.env.PORT || 3000;

// Connect to Database
connectDB();

// Create HTTP Server
const server = http.createServer(app);

// Setup WebSocket Server
setupWebSocket(server);

// Start Server
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
