const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  tambahLimbah,
  getAllLimbah,
  getLimbahById,
  editLimbah,
  hapusLimbah
} = require('../controllers/limbahController');

// Ambil semua limbah (tidak perlu login)
router.get('/', getAllLimbah);

// Ambil limbah by ID (tidak perlu login)
router.get('/:id', getLimbahById);

// Tambah limbah (perlu login)
router.post('/', auth, tambahLimbah);

// Edit limbah (perlu login)
router.put('/:id', auth, editLimbah);

// Hapus limbah (perlu login)
router.delete('/:id', auth, hapusLimbah);

module.exports = router;
