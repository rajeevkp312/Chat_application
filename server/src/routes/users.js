const express = require('express');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Routes
router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);

module.exports = router;
