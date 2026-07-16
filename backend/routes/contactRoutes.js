const express = require('express');
const { sendMessage, getMessages, markAsRead, deleteMessage } = require('../controller/contactController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', sendMessage);
router.get('/messages', protect, getMessages);
router.put('/messages/:id/read', protect, markAsRead);
router.delete('/messages/:id', protect, deleteMessage);

module.exports = router;
