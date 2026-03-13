const express = require('express');
const { authAdmin, registerAdmin, getProfile } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/login').post(authAdmin);
router.route('/register').post(registerAdmin);
router.route('/profile').get(protect, getProfile);

module.exports = router;