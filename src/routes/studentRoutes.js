const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, classController.getStudents);

module.exports = router;
