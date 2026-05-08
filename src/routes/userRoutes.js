const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  gantiPassword,
  getStatistik
} = require('../controllers/userController');

router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.put('/ganti-password', auth, gantiPassword);
router.get('/statistik', auth, getStatistik);

module.exports = router;
