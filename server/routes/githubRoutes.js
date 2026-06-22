const express = require('express');
const router = express.Router();
const { getGithubData } = require('../controllers/githubController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/data', authMiddleware, getGithubData);

module.exports = router;
