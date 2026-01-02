// CARA MEMBUAT ADMIN ACCOUNT
// ===========================

// STEP 1: Generate hash password
// Buka browser: http://localhost:5260/swagger
// Cari endpoint: POST /api/auth/hash-password
// Input: { "password": "Password123!" }
// Copy hash yang muncul

// STEP 2: Jalankan script ini di mongosh
// Command: mongosh < create-admin.js

use nurron_parfume

// GANTI HASH DI BAWAH INI DENGAN HASH DARI SWAGGER
const passwordHash = "$2a$11$PASTE_YOUR_HASH_HERE";

// Insert Admin
db.users.insertOne({
    name: "Owner Admin",
    email: "admin@nurronparfume.com",
    passwordHash: passwordHash,
    role: "Admin",
    phone: "081234567890",
    createdAt: new Date()
});

// Insert Customer Demo (Optional)
db.users.insertOne({
    name: "Demo Customer",
    email: "customer@nurronparfume.com",
    passwordHash: passwordHash, // Pakai hash yang sama
    role: "Customer",
    phone: "081111111111",
    createdAt: new Date()
});

// Verifikasi
print("\n=== USERS CREATED ===");
db.users.find({}, { passwordHash: 0 }).forEach(printjson);

print("\n✅ Admin account created!");
print("Email: admin@nurronparfume.com");
print("Password: Password123!");
