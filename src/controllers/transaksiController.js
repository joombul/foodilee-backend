
const pool = require('../config/db');

// BUAT TRANSAKSI
const buatTransaksi = async (req, res) => {
  const { limbah_id, harga } = req.body;
  const penerima_id = req.user.id;

  try {
    // Cek limbah ada dan masih aktif
    const limbah = await pool.query(
      'SELECT * FROM limbah WHERE id = $1 AND status = $2',
      [limbah_id, 'aktif']
    );

    if (limbah.rows.length === 0) {
      return res.status(404).json({ message: 'Limbah tidak ditemukan atau sudah tidak aktif' });
    }

    const penyedia_id = limbah.rows[0].user_id;

    // Cek user tidak beli limbah sendiri
    if (penyedia_id === penerima_id) {
      return res.status(400).json({ message: 'Tidak bisa membeli limbah sendiri' });
    }

    // Buat transaksi
    const result = await pool.query(
      `INSERT INTO transaksi (limbah_id, penyedia_id, penerima_id, harga)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [limbah_id, penyedia_id, penerima_id, harga]
    );

    // Update status limbah menjadi diproses
    await pool.query(
      'UPDATE limbah SET status = $1 WHERE id = $2',
      ['diproses', limbah_id]
    );

    // Buat notifikasi untuk penyedia
    await pool.query(
      `INSERT INTO notifikasi (user_id, judul, pesan, tipe)
       VALUES ($1, $2, $3, $4)`,
      [penyedia_id, 'Transaksi Baru!', `Limbah ${limbah.rows[0].nama} sedang diproses.`, 'transaksi']
    );

    res.status(201).json({
      message: 'Transaksi berhasil dibuat!',
      transaksi: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// AMBIL SEMUA TRANSAKSI USER
const getAllTransaksi = async (req, res) => {
  const user_id = req.user.id;

  try {
    const result = await pool.query(
      `SELECT t.*, 
        l.nama as nama_limbah, l.kategori, l.foto,
        u1.nama as nama_penyedia,
        u2.nama as nama_penerima
       FROM transaksi t
       JOIN limbah l ON t.limbah_id = l.id
       JOIN users u1 ON t.penyedia_id = u1.id
       JOIN users u2 ON t.penerima_id = u2.id
       WHERE t.penyedia_id = $1 OR t.penerima_id = $1
       ORDER BY t.created_at DESC`,
      [user_id]
    );

    res.json({
      message: 'Berhasil ambil data transaksi',
      total: result.rows.length,
      transaksi: result.rows
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// AMBIL TRANSAKSI BY ID
const getTransaksiById = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  try {
    const result = await pool.query(
      `SELECT t.*,
        l.nama as nama_limbah, l.kategori, l.foto,
        u1.nama as nama_penyedia, u1.no_whatsapp as wa_penyedia,
        u2.nama as nama_penerima, u2.no_whatsapp as wa_penerima
       FROM transaksi t
       JOIN limbah l ON t.limbah_id = l.id
       JOIN users u1 ON t.penyedia_id = u1.id
       JOIN users u2 ON t.penerima_id = u2.id
       WHERE t.id = $1 AND (t.penyedia_id = $2 OR t.penerima_id = $2)`,
      [id, user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan' });
    }

    res.json({
      message: 'Berhasil ambil data transaksi',
      transaksi: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// UPDATE STATUS TRANSAKSI
const updateStatusTransaksi = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const user_id = req.user.id;

  const validStatus = ['diproses', 'selesai', 'dibatalkan'];
  if (!validStatus.includes(status)) {
    return res.status(400).json({ message: 'Status tidak valid' });
  }

  try {
    const cek = await pool.query(
      'SELECT * FROM transaksi WHERE id = $1 AND (penyedia_id = $2 OR penerima_id = $2)',
      [id, user_id]
    );

    if (cek.rows.length === 0) {
      return res.status(403).json({ message: 'Tidak punya akses transaksi ini' });
    }

    const result = await pool.query(
      'UPDATE transaksi SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );

    // Kalau selesai, update status limbah jadi selesai
    if (status === 'selesai') {
      await pool.query(
        'UPDATE limbah SET status = $1 WHERE id = $2',
        ['selesai', cek.rows[0].limbah_id]
      );
    }

    // Kalau dibatalkan, kembalikan status limbah ke aktif
    if (status === 'dibatalkan') {
      await pool.query(
        'UPDATE limbah SET status = $1 WHERE id = $2',
        ['aktif', cek.rows[0].limbah_id]
      );
    }

    res.json({
      message: 'Status transaksi berhasil diupdate!',
      transaksi: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { buatTransaksi, getAllTransaksi, getTransaksiById, updateStatusTransaksi };
