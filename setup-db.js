const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupDatabase() {
  try {
    // Koneksi tanpa database untuk buat database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    // Buat database
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'jwt_auth'}`);
    console.log('✓ Database created/exists');

    // Gunakan database
    await connection.query(`USE ${process.env.DB_NAME || 'jwt_auth'}`);

    // Buat tabel users
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        email VARCHAR(100),
        role VARCHAR(20) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Table users created/exists');

    // Buat tabel untuk token blacklist (untuk logout)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS token_blacklist (
        id INT PRIMARY KEY AUTO_INCREMENT,
        token TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Table token_blacklist created/exists');

    await connection.end();
    console.log('\n✅ Database setup complete!');
  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
  }
}

setupDatabase();
