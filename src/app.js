const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/auth', require('./routes/authRoutes'));
app.use('/class', require('./routes/classRoutes'));
app.use('/students', require('./routes/studentRoutes'));
app.use('/attendance', require('./routes/attendanceRoutes'));

// Basic Route for testing
app.get('/', (req, res) => {
    res.json({ success: true, message: 'API is running' });
});

module.exports = app;
