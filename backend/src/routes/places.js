const express        = require('express');
const router         = express.Router();
const pool           = require('../db');
const authMiddleware = require('../middleware/auth');

// ── Helper: cari ID dari tabel lookup ─────────────────────────
async function getId(table, col, val, client) {
  const db = client || pool;
  const r = await db.query(`SELECT ${table}_id FROM ${table} WHERE ${col} = $1`, [val]);
  if (!r.rows.length) throw new Error(`"${val}" tidak ada di tabel ${table}`);
  return r.rows[0][`${table}_id`];
}

// ================================================================
// GET /api/places — semua tempat ibadah + filter
// ================================================================
router.get('/', async (req, res) => {
  const { jenis_agama, jenis_tempat, kecamatan, kondisi } = req.query;
  let where = '';
  const params = [];
  let idx = 1;

  if (jenis_agama)  { where += ` AND jenis_agama  = $${idx++}`;      params.push(jenis_agama); }
  if (jenis_tempat) { where += ` AND jenis_tempat ILIKE $${idx++}`;  params.push(`%${jenis_tempat}%`); }
  if (kecamatan)    { where += ` AND kecamatan   ILIKE $${idx++}`;   params.push(`%${kecamatan}%`); }
  if (kondisi)      { where += ` AND kondisi      = $${idx++}`;      params.push(kondisi); }

  try {
    const result = await pool.query(
      `SELECT * FROM v_places_lengkap WHERE 1=1 ${where} ORDER BY jenis_agama, nama`,
      params
    );
    res.json({ success: true, total: result.rowCount, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ================================================================
// GET /api/places/nearby — terdekat dari koordinat user (PostGIS)
// ================================================================
router.get('/nearby', async (req, res) => {
  const { lat, lng, jenis_agama, kondisi } = req.query;
  const radius = parseFloat(req.query.radius) || 3;

  if (!lat || !lng)
    return res.status(400).json({ success: false, message: 'lat dan lng wajib diisi.' });

  const params = [parseFloat(lng), parseFloat(lat), radius * 1000];
  let idx = 4;
  let where = '';

  if (jenis_agama) { where += ` AND jenis_agama = $${idx++}`; params.push(jenis_agama); }
  if (kondisi)     { where += ` AND kondisi     = $${idx++}`; params.push(kondisi); }

  try {
    const result = await pool.query(`
      SELECT *,
        ROUND(ST_Distance(
          lokasi::geography,
          ST_MakePoint($1, $2)::geography
        )::numeric / 1000, 2) AS jarak_km
      FROM v_places_lengkap
      WHERE ST_DWithin(
        lokasi::geography,
        ST_MakePoint($1, $2)::geography,
        $3
      ) ${where}
      ORDER BY jarak_km ASC
      LIMIT 30
    `, params);
    res.json({ success: true, total: result.rowCount, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ================================================================
// GET /api/places/stats — statistik dari materialized view
// ================================================================
router.get('/stats', async (req, res) => {
  try {
    const byAgama     = await pool.query('SELECT nama_agama AS jenis_agama, SUM(total) AS total FROM mv_statistik_ibadah GROUP BY nama_agama ORDER BY total DESC');
    const byKecamatan = await pool.query('SELECT nama_kecamatan AS kecamatan, SUM(total) AS total FROM mv_statistik_ibadah GROUP BY nama_kecamatan ORDER BY total DESC');
    const total       = byAgama.rows.reduce((s, r) => s + parseInt(r.total), 0);
    res.json({ success: true, data: { by_agama: byAgama.rows, by_kecamatan: byKecamatan.rows, total } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ================================================================
// GET /api/places/options — data dropdown untuk form
// ================================================================
router.get('/options', async (req, res) => {
  try {
    const [agama, jenis, kecamatan, kondisi] = await Promise.all([
      pool.query('SELECT agama_id AS id, nama_agama AS nama FROM agama ORDER BY agama_id'),
      pool.query('SELECT jenis_id AS id, nama_jenis AS nama FROM jenis_tempat ORDER BY jenis_id'),
      pool.query('SELECT kecamatan_id AS id, nama_kecamatan AS nama FROM kecamatan_ibadah ORDER BY nama_kecamatan'),
      pool.query('SELECT kondisi_id AS id, nama_kondisi AS nama FROM kondisi_bangunan ORDER BY kondisi_id'),
    ]);
    res.json({ success: true, data: { agama: agama.rows, jenis: jenis.rows, kecamatan: kecamatan.rows, kondisi: kondisi.rows } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ================================================================
// GET /api/places/:id — detail satu tempat ibadah
// ================================================================
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM v_places_lengkap WHERE id = $1', [req.params.id]);
    if (!result.rows.length)
      return res.status(404).json({ success: false, message: 'Tidak ditemukan.' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ================================================================
// POST /api/places — tambah tempat ibadah (perlu login)
// ================================================================
router.post('/', authMiddleware, async (req, res) => {
  const {
    nama, jenis_agama, jenis_tempat, kecamatan, kondisi,
    kelurahan, alamat, kapasitas, tahun_berdiri,
    fasilitas_wudhu, fasilitas_parkir, fasilitas_toilet, aksesibilitas,
    catatan, lat, lng
  } = req.body;

  if (!nama || !jenis_agama || !lat || !lng)
    return res.status(400).json({ success: false, message: 'Wajib: nama, jenis_agama, lat, lng.' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const agamaId     = await getId('agama',            'nama_agama',     jenis_agama,  client);
    const jenisId     = await getId('jenis_tempat',     'nama_jenis',     jenis_tempat, client);
    const kecamatanId = await getId('kecamatan_ibadah', 'nama_kecamatan', kecamatan,    client);
    const kondisiId   = kondisi ? await getId('kondisi_bangunan', 'nama_kondisi', kondisi, client) : null;

    const result = await client.query(`
      INSERT INTO places (
        nama, agama_id, jenis_id, kecamatan_id, kondisi_id,
        kelurahan, alamat, kapasitas, tahun_berdiri,
        fasilitas_wudhu, fasilitas_parkir, fasilitas_toilet, aksesibilitas,
        catatan, lokasi
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,
        ST_SetSRID(ST_MakePoint($16, $15), 4326)
      ) RETURNING id, nama
    `, [
      nama, agamaId, jenisId, kecamatanId, kondisiId,
      kelurahan, alamat, kapasitas || null, tahun_berdiri || null,
      fasilitas_wudhu || false, fasilitas_parkir || false,
      fasilitas_toilet || false, aksesibilitas || false,
      catatan || null,
      parseFloat(lat), parseFloat(lng)
    ]);

    await client.query('COMMIT');
    res.status(201).json({ success: true, message: 'Berhasil ditambahkan!', data: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
});

// ================================================================
// PUT /api/places/:id — update (perlu login)
// ================================================================
router.put('/:id', authMiddleware, async (req, res) => {
  const {
    nama, jenis_agama, jenis_tempat, kecamatan, kondisi,
    kelurahan, alamat, kapasitas, tahun_berdiri,
    fasilitas_wudhu, fasilitas_parkir, fasilitas_toilet, aksesibilitas,
    catatan, lat, lng
  } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const agamaId     = await getId('agama',            'nama_agama',     jenis_agama,  client);
    const jenisId     = await getId('jenis_tempat',     'nama_jenis',     jenis_tempat, client);
    const kecamatanId = await getId('kecamatan_ibadah', 'nama_kecamatan', kecamatan,    client);
    const kondisiId   = kondisi ? await getId('kondisi_bangunan', 'nama_kondisi', kondisi, client) : null;

    const result = await client.query(`
      UPDATE places SET
        nama=$1, agama_id=$2, jenis_id=$3, kecamatan_id=$4, kondisi_id=$5,
        kelurahan=$6, alamat=$7, kapasitas=$8, tahun_berdiri=$9,
        fasilitas_wudhu=$10, fasilitas_parkir=$11, fasilitas_toilet=$12,
        aksesibilitas=$13, catatan=$14,
        lokasi=ST_SetSRID(ST_MakePoint($16, $15), 4326)
      WHERE id=$17 RETURNING id, nama
    `, [
      nama, agamaId, jenisId, kecamatanId, kondisiId,
      kelurahan, alamat, kapasitas || null, tahun_berdiri || null,
      fasilitas_wudhu || false, fasilitas_parkir || false,
      fasilitas_toilet || false, aksesibilitas || false,
      catatan || null,
      parseFloat(lat), parseFloat(lng), req.params.id
    ]);

    if (!result.rows.length) { await client.query('ROLLBACK'); return res.status(404).json({ success: false, message: 'Tidak ditemukan.' }); }
    await client.query('COMMIT');
    res.json({ success: true, message: 'Berhasil diupdate!', data: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
});

// ================================================================
// DELETE /api/places/:id — hapus (perlu login)
// ================================================================
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM places WHERE id=$1 RETURNING id, nama', [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Tidak ditemukan.' });
    res.json({ success: true, message: `${result.rows[0].nama} berhasil dihapus.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;