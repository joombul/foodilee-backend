const pool = require('../config/db');

// TAMBAH LIMBAH
const tambahLimbah = async (req, res) => {
  const { nama, kategori, jenis, berat, satuan, kondisi, harga, lokasi, deskripsi, batas_waktu } = req.body;
  const user_id = req.user.id;

  try {
    const result = await pool.query(
      `INSERT INTO limbah 
        (user_id, nama, kategori, jenis, berat, satuan, kondisi, harga, lokasi, deskripsi, batas_waktu)
       VALUES 
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [user_id, nama, kategori, jenis, berat, satuan, kondisi, harga, lokasi, deskripsi, batas_waktu]
    );

    res.status(201).json({
      message: 'Limbah berhasil ditambahkan!',
      limbah: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// AMBIL SEMUA LIMBAH
const getAllLimbah = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT l.*, u.nama as nama_pemilik, u.no_whatsapp
       FROM limbah l
       JOIN users u ON l.user_id = u.id
       ORDER BY l.created_at DESC`
    );

    res.json({
      message: 'Berhasil ambil data limbah',
      total: result.rows.length,
      limbah: result.rows
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// AMBIL LIMBAH BY ID
const getLimbahById = async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      `SELECT l.*, u.nama as nama_pemilik, u.no_whatsapp
       FROM limbah l
       JOIN users u ON l.user_id = u.id
       WHERE l.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Limbah tidak ditemukan' });
    }

    res.json({
      message: 'Berhasil ambil data limbah',
      limbah: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// EDIT LIMBAH
const editLimbah = async (req, res) => {
  const { id } = req.params;
  const { nama, kategori, jenis, berat, satuan, kondisi, harga, lokasi, deskripsi, batas_waktu, status } = req.body;
  const user_id = req.user.id;

  try {
    // Cek apakah limbah milik user ini
    const cek = await pool.query(
      'SELECT * FROM limbah WHERE id = $1 AND user_id = $2',
      [id, user_id]
    );

    if (cek.rows.length === 0) {
      return res.status(403).json({ message: 'Tidak punya akses edit limbah ini' });
    }

    const result = await pool.query(
      `UPDATE limbah SET
        nama=$1, kategori=$2, jenis=$3, berat=$4, satuan=$5,
        kondisi=$6, harga=$7, lokasi=$8, deskripsi=$9,
        batas_waktu=$10, status=$11
       WHERE id=$12 AND user_id=$13
       RETURNING *`,
      [nama, kategori, jenis, berat, satuan, kondisi, harga, lokasi, deskripsi, batas_waktu, status, id, user_id]
    );

    res.json({
      message: 'Limbah berhasil diupdate!',
      limbah: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// HAPUS LIMBAH
const hapusLimbah = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  try {
    // Cek apakah limbah milik user ini
    const cek = await pool.query(
      'SELECT * FROM limbah WHERE id = $1 AND user_id = $2',
      [id, user_id]
    );

    if (cek.rows.length === 0) {
      return res.status(403).json({ message: 'Tidak punya akses hapus limbah ini' });
    }

    await pool.query('DELETE FROM limbah WHERE id = $1', [id]);

    res.json({ message: 'Limbah berhasil dihapus!' });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { tambahLimbah, getAllLimbah, getLimbahById, editLimbah, hapusLimbah };
