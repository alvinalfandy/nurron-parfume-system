# Nurron Parfume Reseller System

Sistem manajemen reseller parfum modern dengan fitur e-commerce, manajemen stok real-time, laporan keuangan, dan pelacakan pesanan. Dibangun menggunakan teknologi terbaru .NET 9 dan Next.js 16.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)

## Features

- **Dashboard**: Statistik penjualan harian, total pendapatan, dan produk terlaris secara real-time.
- **Product Management**: Manajemen produk lengkap dengan varian ukuran (30ml, 50ml) dan harga berbeda.
- **Order Processing**: Alur pesanan lengkap dari Customer (Checkout) -> Admin (Verifikasi Bukti Bayar) -> Packing -> Shipping.
- **Payment Proof**: Customer dapat mengupload bukti transfer, dan Admin dapat memverifikasinya langsung dari dashboard.
- **Reports**: Export laporan penjualan harian/bulanan ke format PDF dan CSV.
- **Reseller System**: Harga khusus untuk reseller terdaftar.
- **Responsive Design**: Tampilan optimal di Desktop dan Mobile (Smartphone).

## Tech Stack

### Backend
- **.NET 9.0 (ASP.NET Core Web API)**
- **C#**
- **MongoDB** (NoSQL Database)
- **JWT Authentication** (Stateless)
- **RepoDB / MongoDB Driver**

### Frontend
- **Next.js 16.1** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Axios** (API Integration)
- **Recharts** (Data Visualization)
- **jsPDF** (Report Generation)

## Project Structure

```bash
nurron-parfume/
├── backend/
│   └── NurronParfume.Api/
│       ├── Controllers/          # API Ends (Products, Orders, Auth)
│       ├── Models/               # MongoDB Entities
│       ├── Services/             # Business Logic (Stock, Report)
│       ├── DTOs/                 # Data Transfer Objects
│       └── Program.cs            # App Configuration & DI
│
└── frontend/
    ├── app/                      # Next.js App Router Pages
    │   ├── (auth)/               # Login & Register
    │   ├── admin/                # Admin Dashboard & CMS
    │   └── (public)/             # Customer Storefront
    ├── components/               # Reusable UI Components
    ├── lib/                      # Utilities & API Config
    └── public/                   # Static Assets
```

## Prerequisites

- **Node.js 18+** (Disarankan v20 LTS)
- **.NET 9.0 SDK**
- **MongoDB** (Local atau Atlas)
- **Git**

## Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/nurron-parfume.git
cd nurron-parfume
```

### 2. Backend Setup
```bash
cd backend/NurronParfume.Api

# Restore dependencies
dotnet restore

# Run the application
dotnet run
# Backend will run on http://localhost:5260
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Run development server
npm run dev
# Frontend will run on http://localhost:3000
```

## Environment Variables

### Frontend (`frontend/.env.local`)
Buat file `.env.local` di dalam folder frontend:

```env
NEXT_PUBLIC_API_URL=http://localhost:5260/api
```

### Backend (`appsettings.json`)
Konfigurasi database ada di `backend/NurronParfume.Api/appsettings.json`:

```json
{
  "MongoDB": {
    "ConnectionString": "mongodb://localhost:27017",
    "DatabaseName": "NurronParfumeDB"
  },
  "Jwt": {
    "SecretKey": "KunciRahasiaMinimal32KarakterHarusPanjang",
    "ExpirationHours": 24
  }
}
```

## Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend/NurronParfume.Api
dotnet run
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Buka browser dan akses:
- **Frontend**: `http://localhost:3000`
- **Swagger API**: `http://localhost:5260/swagger`

## Database

Aplikasi ini menggunakan **MongoDB**. Collection utama:
- `Users`: Data admin dan customer.
- `Products`: Data parfum dan varian.
- `Orders`: Transaksi pesanan.
- `Payments`: Log pembayaran dan bukti transfer.

## API Documentation

Dokumentasi endpoint tersedia via Swagger UI saat backend berjalan:
`http://localhost:5260/swagger/index.html`

Main endpoints:
- `GET /api/products`: List katalog produk.
- `POST /api/orders`: Buat pesanan baru.
- `GET /api/dashboard/stats`: Statistik admin.
- `POST /api/payments/upload-proof`: Upload bukti bayar.

---
*Last Updated: January 2026*
