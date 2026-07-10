const { Client } = require('pg');

async function checkDatabases() {
  const connectionStrings = [
    "postgresql://hackathon_participant_2026:%2AH4ck4thonK3men0P2026%40@34.101.155.200:5432/hackathon_2026",
    "postgresql://hackathon_participant_2026:%2AH4ck4thonK3men0P2026%40@34.101.155.200:5432/postgres",
  ];

  for (const str of connectionStrings) {
    console.log(`\nTrying URL: ${str.replace(/%2AH4ck.*%40/, '***')}`);
    // add sslmode=require
    const client = new Client({ 
      connectionString: str, 
      ssl: { rejectUnauthorized: false }
    });
    try {
      await client.connect();
      console.log(`✅ Connected successfully to ${str.split('/').pop()}!`);
      
      const res = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public'
      `);
      console.log("Tables in database:", res.rows.map(r => r.table_name).join(", "));
      
      if (res.rows.some(r => r.table_name === 'anggota_koperasi')) {
        const countRes = await client.query('SELECT COUNT(*) FROM anggota_koperasi');
        console.log("Anggota count in DB:", countRes.rows[0].count);
      }

      await client.end();
    } catch (err) {
      console.log(`❌ Failed: ${err.message}`);
    }
  }
}

checkDatabases();
