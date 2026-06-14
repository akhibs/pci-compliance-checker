require("dotenv").config();
const jwt = require("jsonwebtoken");

try {
  const token = jwt.sign(
    { id: "43524634263463", email: "akigbepaul555@gmail.com", role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN },
  );
  console.log(token);
} catch (err) {
  console.error(err.message);
}
