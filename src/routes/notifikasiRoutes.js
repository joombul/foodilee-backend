const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getAllNotifikasi,
  tandaiDibaca,
  tandaiSemuaDibaca,
  hapusNotifikasi
} = require('../controllers/notifikasiController');

router.get('/', auth, getAllNotifikasi);
router.put('/baca-semua', auth, tandaiSemuaDibaca);
router.put('/:id', auth, tandaiDibaca);
router.delete('/:id', auth, hapusNotifikasi);

module.exports = router;
