const bycrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../db/pool");

async function register(req, res) {
  const { email, password, full_name, role } = req.body;

  if (!email || !password || !full_name) {
    return res
      .status(400)
      .json({ error: "Email, password and full name are required" });
  }

  try {
    //check if user already exist
    const existing = await pool.query(`SELECT id FROM users WHERE email = $1`, [
      email,
    ]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "Email already registered" });
    }

    //Hash password - never store plain text
    const hashed = await bycrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (email, password, full_name, role) VALUES($1, $2, $3, $4) RETURNING id, email, full_name, role, created_at`,
      [email, hashed, full_name, role || "viewer"],
    );

    res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    console.error("Registered error:", err.message);
    res.status(500).json({ error: "Internal server Error" });
  }
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const result = await pool.query(
      `SELECT * FROM users WHERE email = $1 AND is_active = true`,
      [email],
    );

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ error: "invalid credentials" });
    }

    const valid = await bycrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid Credentials" });
    }

    //Update last login
    await pool.query(`UPDATE users SET last_login = NOW() WHERE id = $1`, [
      user.id,
    ]);

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    conspole.error("Login error:", err.message);
    res.status(500).json({ error: "Internal server Error" });
  }
}

async function me(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, email, full_name, role, created_at, last_login FROM users WHERE id = $1`,
      [req.user.id],
    );
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
}

module.exports = { register, login, me };
