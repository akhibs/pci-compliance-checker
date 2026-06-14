require("dotenv").config();
const app = require("./app");
const pool = require("./db/pool");

const PORT = process.env.PORT || 3001;

async function start() {
  try {
    await pool.query("SELECT NOW()");
    console.log("database connection verified");
    app.listen(PORT, () => {
      console.log(`server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("failed to connect to database: ", err.message);
    process.exit(1);
  }
}

start();
