# 🕌 SIG Persebaran Tempat Ibadah Kota Medan

<div align="center">

![Sistem Informasi Geografis](https://img.shields.io/badge/Sistem%20Informasi%20Geografis-Tempat%20Ibadah-2563eb?style=for-the-badge&logo=leaflet&logoColor=white)

[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://postgresql.org)

**Proyek Sistem Informasi Geografis**

</div>

---

## 🎯 Tentang Proyek

**SIG Persebaran Tempat Ibadah Kota Medan** adalah platform web interaktif untuk memvisualisasikan lokasi dan persebaran berbagai tempat ibadah (Masjid, Gereja, Vihara, Pura, dll) di wilayah Kota Medan. Aplikasi ini dibangun untuk mempermudah masyarakat dalam menemukan tempat ibadah terdekat dan melihat detail informasinya secara dinamis melalui antarmuka peta.

## ✨ Fitur Utama

- **Peta Interaktif**: Visualisasi marker lokasi tempat ibadah berbasis OpenStreetMap menggunakan Leaflet.js.
- **Filter Kategori**: Menyaring tempat ibadah berdasarkan agama atau jenis tempat ibadah.
- **Detail Lokasi**: Menampilkan informasi lengkap setiap tempat ibadah saat marker dipilih.
- **Cari Terdekat**: Fasilitas untuk menemukan tempat ibadah di sekitar pengguna.

## 🛠️ Teknologi yang Digunakan

- **Frontend**: React.js, Vite, React Leaflet, React Router DOM, TailwindCSS/CSS Native
- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL (dilengkapi PostGIS untuk pengolahan data spasial)

## 📁 Struktur Direktori

```text
gis-ibadah/
├── backend/       # REST API (Node.js + Express)
└── web/           # Aplikasi Frontend (React.js + Vite)
```

## 🚀 Cara Menjalankan Proyek

### 1. Prasyarat
Pastikan Anda telah menginstal **Node.js** dan **PostgreSQL/PostGIS** di sistem Anda.

### 2. Setup Backend
Buka terminal, masuk ke direktori `backend`, instal dependensi, sesuaikan file konfigurasi database, lalu jalankan server.
```bash
cd backend
npm install
# Jangan lupa untuk mengatur koneksi database pada file .env
npm run dev
```

### 3. Setup Web (Frontend)
Buka terminal baru, masuk ke direktori `web`, instal dependensi, dan jalankan web server.
```bash
cd web
npm install
npm run dev
```

Aplikasi dapat diakses melalui browser pada URL yang ditampilkan (biasanya `http://localhost:5173`).

---

<div align="center">
Dibuat untuk memenuhi tugas Proyek Sistem Informasi Geografis.
</div>
