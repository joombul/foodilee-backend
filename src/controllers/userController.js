const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// AMBIL PROFILE USER
const getProfile = async (req, res) => {
  const user_id = req.user.id;

  try {
    const result = await pool.query(
      'SELECT id, nama, email, no_whatsapp, lokasi, role, created_at FROM users WHERE id = $1',
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.json({
      message: 'Berhasil ambil profile',
      user: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// UPDATE PROFILE USER
const updateProfile = async (req, res) => {
  const user_id = req.user.id;
  const { nama, no_whatsapp, lokasi } = req.body;

  try {
    const result = await pool.query(
      `UPDATE users SET nama=$1, no_whatsapp=$2, lokasi=$3
       WHERE id=$4 RETURNING id, nama, email, no_whatsapp, lokasi`,
      [nama, no_whatsapp, lokasi, user_id]
    );

    res.json({
      message: 'Profile berhasil diupdate!',
      user: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GANTI PASSWORD
const gantiPassword = async (req, res) => {
  const user_id = req.user.id;
  const { password_lama, password_baru } = req.body;

  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE id = $1',
      [user_id]
    );

    const user = result.rows[0];

    // Cek password lama
    const valid = await bcrypt.compare(password_lama, user.password);
    if (!valid) {
      return res.status(400).json({ message: 'Password lama salah' });
    }

    // Enkripsi password baru
    const hashedPassword = await bcrypt.hash(password_baru, 10);

    await pool.query(
      'UPDATE users SET password = $1 WHERE id = $2',
      [hashedPassword, user_id]
    );

    res.json({ message: 'Password berhasil diganti!' });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// AMBIL STATISTIK USER
const getStatistik = async (req, res) => {
  const user_id = req.user.id;

  try {
    const totalLimbah = await pool.query(
      'SELECT COUNT(*) FROM limbah WHERE user_id = $1',
      [user_id]
    );

    const limbahAktif = await pool.query(
      'SELECT COUNT(*) FROM limbah WHERE user_id = $1 AND status = $2',
      [user_id, 'aktif']
    );

    const totalTransaksi = await pool.query(
      'SELECT COUNT(*) FROM transaksi WHERE penyedia_id = $1 OR penerima_id = $1',
      [user_id]
    );

    const totalPendapatan = await pool.query(
      'SELECT COALESCE(SUM(harga), 0) as total FROM transaksi WHERE penyedia_id = $1 AND status = $2',
      [user_id, 'selesai']
    );

    res.json({
      message: 'Berhasil ambil statistik',
      statistik: {
        total_limbah: parseInt(totalLimbah.rows[0].count),
        limbah_aktif: parseInt(limbahAktif.rows[0].count),
        total_transaksi: parseInt(totalTransaksi.rows[0].count),
        total_pendapatan: parseFloat(totalPendapatan.rows[0].total)
      }
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getProfile, updateProfile, gantiPassword, getStatistik };

