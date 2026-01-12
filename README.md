# 🔐 JWT Authentication Project

Project demonstrasi autentikasi menggunakan JWT (JSON Web Token) dengan Express.js backend dan Svelte frontend.

## 📋 Fitur

- ✅ Register user dengan username, password, dan email (opsional)
- ✅ Login dengan username dan password
- ✅ Access token (expired dalam 15 detik untuk demo)
- ✅ Refresh token (expired dalam 7 hari)
- ✅ Protected route `/profile`
- ✅ Logout (blacklist token)
- ✅ Password hashing dengan bcrypt
- ✅ Database SQLite dengan better-sqlite3

## 🛠 Tech Stack

### Backend
- Express.js 5.x
- JWT (jsonwebtoken)
- bcrypt untuk password hashing
- better-sqlite3 untuk database
- dotenv untuk environment variables

### Frontend
- Svelte
- Vite

## 📦 Instalasi

### 1. Clone atau download project ini

### 2. Install dependencies backend
```bash
npm install
```

### 3. Install dependencies frontend
```bash
cd frontend
npm install
cd ..
```

### 4. Setup environment variables
File `.env` sudah ada dengan konfigurasi:
```
PORT=3000
JWT_SECRET=rahasia_super
```

### 5. Setup database (opsional - auto create)
Database akan otomatis dibuat saat pertama kali menjalankan server.
Atau jalankan manual:
```bash
node setup-db.js
```

## 🚀 Cara Menjalankan

### Jalankan Backend (Terminal 1)
```bash
# Windows
start-backend.bat

# atau manual
node index.js
```

Server akan berjalan di `http://localhost:3000`

### Jalankan Frontend (Terminal 2)
```bash
# Windows
start-frontend.bat

# atau manual
cd frontend
npm run dev
```

Frontend akan berjalan di `http://localhost:5173`

## 📱 Cara Menggunakan

1. Buka browser ke `http://localhost:5173`
2. Klik "Register disini" untuk membuat akun baru
3. Masukkan username dan password (email opsional)
4. Setelah berhasil register, akan otomatis ke halaman login
5. Login dengan username dan password yang sudah dibuat
6. Setelah login, Anda akan melihat halaman Profile
7. Klik "Refresh Data" untuk mengambil data dari server
8. Token akan expired dalam 15 detik (untuk demo)
9. Klik "Refresh Token" untuk mendapatkan access token baru
10. Klik "Logout" untuk keluar

## 🔑 API Endpoints

### POST `/register`
Register user baru
```json
{
  "username": "user123",
  "password": "password123",
  "email": "user@example.com"
}
```

### POST `/login`
Login dan dapatkan token
```json
{
  "username": "user123",
  "password": "password123"
}
```

Response:
```json
{
  "message": "Login berhasil",
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc..."
}
```

### GET `/profile`
Dapatkan data user (butuh token)
```
Headers:
Authorization: Bearer <access_token>
```

### POST `/refresh`
Refresh access token
```json
{
  "refresh_token": "eyJhbGc..."
}
```

### POST `/logout`
Logout (blacklist token)
```
Headers:
Authorization: Bearer <access_token>
```

## 🗃 Database Schema

### Table: users
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| username | TEXT | Unique username |
| password | TEXT | Hashed password |
| email | TEXT | Email (nullable) |
| role | TEXT | User role (default: 'user') |
| created_at | DATETIME | Timestamp |

### Table: token_blacklist
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| token | TEXT | Blacklisted token |
| created_at | DATETIME | Timestamp |

## ⚙️ Konfigurasi

### Token Expiration
Di `index.js`:
- Access Token: 15 detik (untuk demo)
- Refresh Token: 7 hari

Untuk production, ubah menjadi:
```javascript
const accessToken = jwt.sign(payload, process.env.JWT_SECRET, 
  { expiresIn: "15m" }  // 15 menit
);
```

## 🔒 Security Notes

1. **JWT_SECRET**: Gunakan secret yang kuat untuk production
2. **Password**: Minimal 8 karakter dengan kombinasi huruf, angka, simbol
3. **HTTPS**: Selalu gunakan HTTPS di production
4. **Token Storage**: Hindari menyimpan token di localStorage untuk production
5. **CORS**: Konfigurasi CORS yang ketat untuk production

## 📝 To-Do / Improvements

- [ ] Validasi input yang lebih ketat
- [ ] Rate limiting untuk prevent brute force
- [ ] Email verification
- [ ] Password reset functionality
- [ ] Role-based access control (RBAC)
- [ ] Token rotation
- [ ] Cleanup expired blacklisted tokens

## 🐛 Troubleshooting

### Backend tidak jalan
- Pastikan port 3000 tidak digunakan aplikasi lain
- Check apakah file `.env` ada dan benar
- Jalankan `npm install` lagi

### Frontend tidak jalan
- Pastikan backend sudah jalan dulu
- Check port 5173 tidak bentrok
- Clear cache: `cd frontend && npm run clean && npm install`

### Login gagal
- Pastikan sudah register dulu
- Check username dan password benar
- Lihat console browser (F12) untuk error

### Token expired terus
- Normal, karena untuk demo access token 15 detik
- Klik tombol "Refresh Token"
- Atau ubah durasi di `index.js`

## 📧 Contact

Jika ada pertanyaan atau masalah, silakan buat issue atau pull request.

---

Made with ❤️ using Express.js & Svelte
