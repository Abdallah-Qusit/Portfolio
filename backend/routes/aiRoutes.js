const express = require('express');
const { generateCareerCenterContent, suggest } = require('../controller/aiController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/generate', protect, generateCareerCenterContent);

module.exports = router;
