const express = require('express');
const router = express.Router();
const multer = require('multer');
const { register, login, getProfile, updateProfile, updateCV } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/register', register);
router.post('/login', login);
router.get('/profile', authMiddleware, getProfile);
router.put('/profile', authMiddleware, updateProfile);
router.post('/profile/cv', authMiddleware, upload.single('cv'), updateCV);

module.exports = router;