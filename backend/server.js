const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth',   require('./src/routes/auth'));
app.use('/api/places', require('./src/routes/places'));

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'GIS Tempat Ibadah Medan — API berjalan!',
    endpoints: {
      auth: ['POST /api/auth/register', 'POST /api/auth/login'],
      places: [
        'GET    /api/places',
        'GET    /api/places/stats',
        'GET    /api/places/nearby?lat=&lng=&radius=&jenis_agama=',
        'GET    /api/places/:id',
        'POST   /api/places  (perlu login)',
        'PUT    /api/places/:id  (perlu login)',
        'DELETE /api/places/:id  (perlu login)',
      ]
    }
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} tidak ditemukan.` });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});