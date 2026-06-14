require("dotenv").config();
const fs = require("fs");
const path = require("path");
const pool = require("./pool");

async function migrate() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, "init.sql"), "utf-8");
    await pool.query(sql);
    console.log("Migration complete");
    process.exit(0);
  } catch (err) {
    console.error("Migration failed", err.message);
    process.exit(1);
  }
}

migrate();
