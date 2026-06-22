const express = require('express');
const router = express.Router();
const { uploadCV, analyzeCV, uploadMiddleware } = require('../controllers/aiController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/upload-cv/:job_id', authMiddleware, uploadMiddleware, uploadCV);
router.post('/analyze/:job_id', authMiddleware, analyzeCV);

module.exports = router;