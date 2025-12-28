const express = require('express');
const router = express.Router();
const classController = require('../controllers/classController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/', authMiddleware, classController.getClasses);
router.post('/', authMiddleware, classController.createClass);
router.post('/:id/add-student', authMiddleware, classController.addStudent);
router.get('/:id', authMiddleware, classController.getClass);
router.get('/:id/my-attendance', authMiddleware, classController.getMyAttendance);

module.exports = router;
