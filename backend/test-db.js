const { Pool } = require("pg");

const pool = new Pool({
  connectionString: "postgresql://postgres.tznhqdpvcpgyddwvlumv:kopdesloop123@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
});

pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.error("Connection failed on 5432:", err.message);
    const pool2 = new Pool({
      connectionString: "postgresql://postgres.tznhqdpvcpgyddwvlumv:kopdesloop123@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres"
    });
    pool2.query("SELECT NOW()", (err2, res2) => {
        if (err2) {
            console.error("Connection failed on 6543:", err2.message);
        } else {
            console.log("Success on 6543!");
        }
        process.exit();
    });
  } else {
    console.log("Success on 5432!");
    process.exit();
  }
});
