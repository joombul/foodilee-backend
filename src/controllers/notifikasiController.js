const pool = require('../config/db');

// AMBIL SEMUA NOTIFIKASI USER
const getAllNotifikasi = async (req, res) => {
  const user_id = req.user.id;

  try {
    const result = await pool.query(
      `SELECT * FROM notifikasi 
       WHERE user_id = $1 
       ORDER BY created_at DESC`,
      [user_id]
    );

    res.json({
      message: 'Berhasil ambil notifikasi',
      total: result.rows.length,
      notifikasi: result.rows
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// TANDAI NOTIFIKASI SUDAH DIBACA
const tandaiDibaca = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  try {
    const result = await pool.query(
      `UPDATE notifikasi SET is_read = true 
       WHERE id = $1 AND user_id = $2 
       RETURNING *`,
      [id, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Notifikasi tidak ditemukan' });
    }

    res.json({
      message: 'Notifikasi ditandai sudah dibaca',
      notifikasi: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// TANDAI SEMUA NOTIFIKASI SUDAH DIBACA
const tandaiSemuaDibaca = async (req, res) => {
  const user_id = req.user.id;

  try {
    await pool.query(
      'UPDATE notifikasi SET is_read = true WHERE user_id = $1',
      [user_id]
    );

    res.json({ message: 'Semua notifikasi ditandai sudah dibaca' });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// HAPUS NOTIFIKASI
const hapusNotifikasi = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  try {
    await pool.query(
      'DELETE FROM notifikasi WHERE id = $1 AND user_id = $2',
      [id, user_id]
    );

    res.json({ message: 'Notifikasi berhasil dihapus' });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getAllNotifikasi, tandaiDibaca, tandaiSemuaDibaca, hapusNotifikasi };

