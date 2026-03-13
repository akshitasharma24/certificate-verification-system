const express = require('express');
const { authUser, registerUser, getAllUsers, getUserProfile, recordCertificateAccess, getUserCertificates, deleteUserAccount } = require('../controllers/userController');
const { protect, adminProtect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/login').post(authUser);
router.route('/register').post(registerUser);
router.route('/profile').get(protect, getUserProfile);
router.route('/access-certificate').post(protect, recordCertificateAccess);
router.route('/my-certificates').get(protect, getUserCertificates);
router.route('/delete-account').delete(protect, deleteUserAccount);

// Admin routes
router.route('/').get(adminProtect, getAllUsers);

module.exports = router;