const { Pool } = require("pg");
const dotenv = require("dotenv");
dotenv.config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function checkData() {
  try {
    const res = await pool.query('SELECT COUNT(*) FROM anggota_koperasi');
    console.log("Anggota count:", res.rows[0].count);
    const res2 = await pool.query('SELECT COUNT(*) FROM produk_koperasi');
    console.log("Produk count:", res2.rows[0].count);
  } catch (err) {
    console.error("Error checking data:", err.message);
  } finally {
    pool.end();
  }
}

checkData();
