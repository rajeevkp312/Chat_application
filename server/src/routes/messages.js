const express = require('express');
const messageController = require('../controllers/messageController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Routes
router.get('/conversations/:id/messages', messageController.getConversationMessages);
router.post('/messages/read', messageController.markMessagesAsRead);

module.exports = router;
