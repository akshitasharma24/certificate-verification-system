const express = require('express');
const { uploadCertificates, getCertificates, getCertificateById, getUserCertificateById, deleteCertificate, searchCertificate } = require('../controllers/certificateController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../utils/excelUpload');
const router = express.Router();

// Admin routes (protected)
router.route('/upload')
  .post(protect, upload.single('file'), uploadCertificates);

router.route('/')
  .get(protect, getCertificates);

router.route('/:id')
  .get(protect, getCertificateById)
  .delete(protect, deleteCertificate);

// User route for certificate access
router.route('/user/:id')
  .get(protect, getUserCertificateById); // Requires user authentication

// Public route for certificate verification
router.route('/search/:id')
  .get(searchCertificate); // Public route - no authentication needed

module.exports = router;