const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTER
const register = async (req, res) => {
  const { nama, email, password, no_whatsapp, lokasi } = req.body;

  try {
    // Cek email sudah ada atau belum
    const cekEmail = await pool.query(
      'SELECT * FROM users WHERE email = $1', [email]
    );
    if (cekEmail.rows.length > 0) {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }

    // Enkripsi password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Simpan user baru
    const result = await pool.query(
      `INSERT INTO users (nama, email, password, no_whatsapp, lokasi)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, nama, email`,
      [nama, email, hashedPassword, no_whatsapp, lokasi]
    );

    res.status(201).json({
      message: 'Registrasi berhasil!',
      user: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// LOGIN
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Cek user ada atau tidak
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1', [email]
    );
    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Email tidak ditemukan' });
    }

    const user = result.rows[0];

    // Cek password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Password salah' });
    }

    // Buat token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login berhasil!',
      token,
      user: { id: user.id, nama: user.nama, email: user.email }
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { register, login };
