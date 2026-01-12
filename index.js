const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const db = require("./db");
require("dotenv").config();

const app = express();
app.use(express.json());

// Enable CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// Register endpoint
app.post("/register", async (req, res) => {
  try {
    const { username, password, email } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "username dan password wajib ada" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user ke database
    const stmt = db.prepare('INSERT INTO users (username, password, email) VALUES (?, ?, ?)');
    const result = stmt.run(username, hashedPassword, email || null);

    res.json({
      message: "Registrasi berhasil",
      userId: result.lastInsertRowid
    });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      res.status(400).json({ message: "Username sudah terdaftar" });
    } else {
      res.status(500).json({ message: "Error: " + error.message });
    }
  }
});

// Login endpoint (update dengan database)
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: "username dan password wajib ada" });
    }

    // Cari user di database
    const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
    const user = stmt.get(username);

    if (!user) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    const payload = {
      id: user.id,
      username: user.username,
      role: user.role
    };

    const accessToken = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "15s" }
    );

    const refreshToken = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: "7d" } // 7 hari - refresh token harus lebih lama dari access token
    );

    res.json({
      message: "Login berhasil",
      access_token: accessToken,
      refresh_token: refreshToken
    });
  } catch (error) {
    res.status(500).json({ message: "Error: " + error.message });
  }
});

function auth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "token tidak ada" });
  }

  const token = authHeader.startsWith('Bearer ') 
    ? authHeader.slice(7) 
    : authHeader;

  // Check if token is blacklisted
  const stmt = db.prepare('SELECT * FROM token_blacklist WHERE token = ?');
  const blacklisted = stmt.get(token);

  if (blacklisted) {
    return res.status(401).json({ message: "Token sudah tidak valid (logout)" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "token tidak valid / expired" });
  }
}

app.get("/profile", auth, (req, res) => {
  res.json({
    message: "ini data rahasia",
    user: req.user
  });
});

app.post("/refresh", (req, res) => {
  const { refresh_token } = req.body;

  if (!refresh_token) {
    return res.status(400).json({ message: "refresh token wajib ada" });
  }

  try {
    const decoded = jwt.verify(refresh_token, process.env.JWT_SECRET);

    const newAccessToken = jwt.sign(
      { id: decoded.id, username: decoded.username, role: decoded.role },
      process.env.JWT_SECRET,
      { expiresIn: "15s" } // Sama dengan access token di login
    );

    res.json({
      access_token: newAccessToken
    });
  } catch {
    res.status(401).json({ message: "refresh token tidak valid" });
  }
});

// Logout endpoint
app.post("/logout", auth, (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader.startsWith('Bearer ') 
    ? authHeader.slice(7) 
    : authHeader;

  // Add token to blacklist
  const stmt = db.prepare('INSERT INTO token_blacklist (token) VALUES (?)');
  stmt.run(token);

  res.json({ message: "Logout berhasil" });
});

app.listen(process.env.PORT, () => {
  console.log("Server berjalan di port", process.env.PORT);
});
