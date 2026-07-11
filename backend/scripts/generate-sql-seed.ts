import prismaClient from '../src/config/prisma';
import fs from 'fs';

const prisma = prismaClient as any;

async function main() {
  console.log("Connecting to Source DB...");
  
  let sqlLines: string[] = [];
  sqlLines.push("-- Supabase Seed File (Generated from Hackathon DB)");
  sqlLines.push("-- Contains 10 rows per table.");
  sqlLines.push("");

  // Get all user tables in the database
  const tables: Array<{ tablename: string }> = await prisma.$queryRaw`
    SELECT tablename 
    FROM pg_catalog.pg_tables 
    WHERE schemaname = 'public' 
      AND tablename NOT IN ('_prisma_migrations', 'kopdesaloop_app_user', 'kopdesaloop_anggota_kontak');
  `;

  for (const tableObj of tables) {
    const tableName = tableObj.tablename;
    console.log(`Extracting from ${tableName}...`);
    try {
      const rows: any[] = await prisma.$queryRawUnsafe(`SELECT * FROM "${tableName}" LIMIT 10`);
      if (rows.length === 0) continue;
      
      sqlLines.push(`-- Table: ${tableName}`);
      
      for (const row of rows) {
        const columns = Object.keys(row);
        const values = columns.map(col => {
          const val = row[col];
          if (val === null) return 'NULL';
          if (typeof val === 'string') return `'${val.replace(/'/g, "''")}'`;
          if (val instanceof Date) return `'${val.toISOString()}'`;
          if (typeof val === 'object') return `'${JSON.stringify(val).replace(/'/g, "''")}'`;
          if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
          return val;
        });
        
        sqlLines.push(`INSERT INTO "${tableName}" ("${columns.join('", "')}") VALUES (${values.join(', ')});`);
      }
      sqlLines.push("");
    } catch (e: any) {
      console.log(`Failed for ${tableName}: ${e.message}`);
    }
  }

  fs.writeFileSync('seed-supabase.sql', sqlLines.join('\n'));
  console.log("✅ seed-supabase.sql generated successfully!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
