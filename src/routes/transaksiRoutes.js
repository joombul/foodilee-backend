const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  buatTransaksi,
  getAllTransaksi,
  getTransaksiById,
  updateStatusTransaksi
} = require('../controllers/transaksiController');

router.post('/', auth, buatTransaksi);
router.get('/', auth, getAllTransaksi);
router.get('/:id', auth, getTransaksiById);
router.put('/:id', auth, updateStatusTransaksi);

module.exports = router;
