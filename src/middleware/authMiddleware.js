const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
    const token = req.header('Authorization');

    if (!token) {
        return res.status(401).json({ success: false, error: 'Unauthorized, token missing or invalid' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({ success: false, error: 'Unauthorized, token missing or invalid' });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ success: false, error: 'Unauthorized, token missing or invalid' });
    }
};

module.exports = authMiddleware;
