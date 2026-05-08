const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');
const limbahRoutes = require('./src/routes/limbahRoutes');
const transaksiRoutes = require('./src/routes/transaksiRoutes');
const notifikasiRoutes = require('./src/routes/notifikasiRoutes');
const userRoutes = require('./src/routes/userRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/limbah', limbahRoutes);
app.use('/api/transaksi', transaksiRoutes);
app.use('/api/notifikasi', notifikasiRoutes);
app.use('/api/user', userRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Food Ilee API berjalan!', status: 'OK' });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});
