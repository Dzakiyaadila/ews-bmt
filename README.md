<div align="center">

# EWS Likuiditas BMT

**Early Warning System for Liquidity Monitoring**

Sistem informasi pemantauan risiko likuiditas untuk Baitul Maal wat Tamwil (BMT).  
Mengubah data keuangan menjadi indikator, peringatan dini, dan informasi historis yang mudah dipahami.

[![Live Application](https://img.shields.io/badge/Live%20Application-EWS%20BMT-16803D?style=for-the-badge&logo=githubpages&logoColor=white)](https://dzakiyaadila.github.io/ews-bmt/)
[![Source Code](https://img.shields.io/badge/Source%20Code-GitHub-24292F?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Dzakiyaadila/ews-bmt/tree/feature/firebase-backend)

![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Vitest](https://img.shields.io/badge/Testing-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white)

[Ikhtisar](#ikhtisar) · [Fitur](#fitur) · [Arsitektur](#arsitektur) · [Instalasi](#instalasi) · [Database](#database) · [Pengembangan](#pengembangan) · [Pengujian](#pengujian)

</div>

> **Versi aplikasi:** gunakan branch [`feature/firebase-backend`](https://github.com/Dzakiyaadila/ews-bmt/tree/feature/firebase-backend) untuk mendapatkan source code yang terintegrasi dengan Firebase. Branch `main` sebelumnya memuat implementasi frontend awal. Branch `gh-pages` digunakan untuk hasil build website.

## Ikhtisar

EWS Likuiditas BMT membantu pengguna memantau kondisi likuiditas berdasarkan kas tersedia, estimasi penerimaan angsuran, penarikan simpanan, pengeluaran operasional, dan kewajiban lainnya. Sistem menghitung indikator likuiditas, memberikan klasifikasi risiko sesuai parameter aktif, serta menyimpan hasil pemantauan dalam database terpusat.

Aplikasi dikembangkan untuk mendukung kegiatan penelitian dan pengelolaan informasi keuangan BMT. Pengguna dapat menelusuri riwayat pemantauan, membandingkan indikator antarperiode, dan menyesuaikan batas peringatan sesuai kewenangannya.

| Tujuan | Pendekatan sistem |
| :--- | :--- |
| Pemantauan likuiditas | Perhitungan indikator berdasarkan input keuangan |
| Peringatan dini | Klasifikasi Normal, Waspada, dan Bahaya |
| Konsistensi historis | Penyimpanan hasil serta snapshot parameter setiap pemantauan |
| Akses data terpusat | Cloud Firestore dengan autentikasi dan pembatasan akses organisasi |
| Kemudahan pengembangan | Pemisahan tampilan, logika bisnis, dan service layer |

## Fitur

| Modul | Kemampuan |
| :--- | :--- |
| **Authentication** | Login email/password, sesi pengguna, logout, dan protected routes |
| **Dashboard** | Ringkasan kondisi terbaru, indikator keuangan, status, dan grafik historis |
| **Input Pemantauan** | Form tanggal dan lima komponen keuangan dengan validasi input |
| **Hasil Perhitungan** | Preview hasil kalkulasi sebelum disimpan ke database |
| **Riwayat Pemantauan** | Pencarian, filter tanggal/status, dan pagination |
| **Detail Pemantauan** | Rincian nominal, hasil indikator, status, dan parameter historis |
| **Tren Likuiditas** | Grafik rasio, saldo prediksi, distribusi status, dan filter periode |
| **Pengaturan Parameter** | Pemilihan metode penilaian dan pengaturan ambang risiko oleh admin |
| **Akses Berbasis Role** | Hak akses admin, staff, dan viewer pada data organisasi |

Akun aplikasi didaftarkan oleh pengelola Firebase. Tidak tersedia pendaftaran mandiri (public sign-up) maupun panel manajemen akun dari aplikasi.

## Arsitektur

Aplikasi menggunakan pendekatan **Backend-as-a-Service (BaaS)**. React berjalan di browser, sedangkan Firebase menyediakan autentikasi dan database. Tidak diperlukan server Express atau MySQL untuk menjalankan implementasi ini.

```mermaid
flowchart TD
    U[Pengguna BMT] --> UI[React UI - GitHub Pages]
    UI --> AUTH[Authentication service]
    UI --> LOGIC[Liquidity calculation]
    UI --> CTX[Organization data context]
    AUTH --> FA[Firebase Authentication]
    CTX --> SVC[Firestore data service]
    LOGIC --> SVC
    SVC --> RULES[Firestore Security Rules]
    FA --> RULES
    RULES --> DB[(Cloud Firestore)]
```

### Teknologi

| Layer | Teknologi |
| :--- | :--- |
| Frontend | React 19, JavaScript, Vite 8 |
| UI | Tailwind CSS 4, shadcn/ui, Base UI, Lucide, Inter |
| Routing | React Router, HashRouter |
| State management | React Context dan Hooks |
| Visualisasi | Recharts |
| Backend | Firebase Authentication, Cloud Firestore |
| Authorization | Firestore Security Rules |
| Quality assurance | ESLint, Vitest, Firebase Emulator Suite |
| Hosting | GitHub Pages, gh-pages |

### Alur pemantauan

```mermaid
flowchart LR
    A[Login] --> B[Input keuangan]
    B --> C[Validasi dan kalkulasi]
    C --> D[Preview hasil]
    D --> E{Simpan?}
    E -->|Edit| B
    E -->|Ya| F[Transaksi Firestore]
    F --> G[Dashboard dan Riwayat]
    G --> H[Tren Likuiditas]
```

Parameter yang digunakan pada preview diperiksa kembali saat penyimpanan. Hasil perhitungan, parameter snapshot, UID pembuat, dan timestamp disimpan bersama. Dashboard dan halaman historis membaca data organisasi melalui listener Firestore.

## Metode penilaian likuiditas

Logika utama berada dalam [`src/utils/liquidity.js`](https://github.com/Dzakiyaadila/ews-bmt/blob/feature/firebase-backend/src/utils/liquidity.js).

### Rumus

| Indikator | Formula implementasi |
| :--- | :--- |
| Total kewajiban | Penarikan simpanan + pengeluaran operasional + kewajiban lainnya |
| Total dana tersedia | Kas tersedia + angsuran masuk |
| Saldo prediksi | Total dana tersedia − total kewajiban |
| Rasio likuiditas | (Kas tersedia ÷ total kewajiban) × 100% |

Jika total kewajiban bernilai nol, rasio disimpan sebagai `null` dan penilaian berbasis rasio berstatus Belum Dinilai. Penilaian berbasis saldo prediksi tetap dapat dilakukan.

### Klasifikasi risiko

Tersedia dua metode penilaian. Berikut parameter awal yang didefinisikan dalam kode:

| Status | Rasio likuiditas | Saldo prediksi |
| :--- | :--- | :--- |
| 🟢 Normal | ≥ 120% | ≥ Rp5.000.000 |
| 🟡 Waspada | ≥ 100% dan < 120% | ≥ Rp2.000.000 dan < Rp5.000.000 |
| 🔴 Bahaya | < 100% | < Rp2.000.000 |

Ambang aktif dapat diubah oleh admin dari menu Pengaturan. Perubahan parameter tidak menghitung ulang status riwayat lama secara otomatis.

<details>
<summary><strong>Contoh perhitungan menggunakan data uji</strong></summary>

| Komponen | Nilai |
| :--- | ---: |
| Kas tersedia | Rp250.000.000 |
| Angsuran masuk | Rp120.000.000 |
| Penarikan simpanan | Rp80.000.000 |
| Pengeluaran operasional | Rp50.000.000 |
| Kewajiban lainnya | Rp50.000.000 |
| **Total kewajiban** | **Rp180.000.000** |
| **Total dana tersedia** | **Rp370.000.000** |
| **Saldo prediksi** | **Rp190.000.000** |
| **Rasio likuiditas** | **138,89%** |
| **Status (parameter rasio awal)** | **Normal** |

</details>

> Rumus dan ambang di atas merupakan metode yang diimplementasikan dalam aplikasi, bukan pernyataan standar regulasi. Metodologi, periode pemantauan, dan parameter harus disetujui oleh pihak BMT sebelum dipakai sebagai dasar keputusan keuangan operasional. Sistem merupakan alat bantu pemantauan, bukan pengganti penilaian manajemen risiko.

## Instalasi

### 1. Prasyarat

- [Node.js](https://nodejs.org/) **24 LTS, minimal 24.12.0** (direkomendasikan untuk memenuhi kebutuhan dependency dan pengujian rules).
- npm, yang disertakan dalam instalasi Node.js.
- [Git](https://git-scm.com/) dan editor seperti [Visual Studio Code](https://code.visualstudio.com/).
- Project Firebase untuk pengembangan dengan Authentication dan Cloud Firestore.

### 2. Clone dan install dependency

```bash
# Ambil versi yang sudah terintegrasi Firebase
git clone -b feature/firebase-backend https://github.com/Dzakiyaadila/ews-bmt.git
cd ews-bmt
npm ci
```

Alternatif tanpa Git: unduh ZIP dari [branch Firebase](https://github.com/Dzakiyaadila/ews-bmt/tree/feature/firebase-backend), ekstrak, lalu buka folder yang berisi `package.json` dan jalankan `npm ci`.

### 3. Konfigurasi environment

Buat file `.env.local` di root project (sejajar dengan `package.json`). Isi menggunakan konfigurasi Web App dari Firebase Console → Project settings → General → Your apps.

```dotenv
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Gunakan konfigurasi project pengembangan yang telah diizinkan pengelolanya. Jangan menaruh password pengguna atau service account private key dalam `.env.local` maupun variabel `VITE_`.

Konfigurasi Firebase Web SDK dimasukkan ke bundle browser pada saat build. Pembatasan API key, Authentication, dan Security Rules harus dikonfigurasi dengan benar. Baca [panduan API key Firebase](https://firebase.google.com/docs/projects/api-keys).

### 4. Jalankan development server

```bash
npm run dev
```

Buka URL Local yang ditampilkan terminal, biasanya [http://localhost:5173/ews-bmt/](http://localhost:5173/ews-bmt/). Gunakan akun Firebase yang memiliki profil organisasi.

Untuk menghentikan server, tekan `Ctrl + C` di terminal. Perubahan file React yang disimpan akan terlihat melalui development server tanpa deploy ulang.

<details>
<summary><strong>Windows: solusi npm tidak dikenali atau konflik PATH</strong></summary>

Instal Node.js dengan opsi npm dan Add to PATH, lalu buka kembali VS Code. Jika memakai PowerShell, jalankan:

```powershell
node -v
npm.cmd -v
npm.cmd ci
npm.cmd run dev
```

Jika Node.js lain (misalnya bawaan ekstensi editor) mendahului instalasi standar, dan Node.js resmi ada di `C:\Program Files\nodejs`, prioritaskan direktori tersebut untuk sesi terminal saat ini:

```powershell
$env:Path = "C:\Program Files\nodejs;$env:Path"
node -v
npm.cmd -v
```

</details>

## Database

### Struktur Cloud Firestore

```text
users/
└── {uid}/
    ├── email
    ├── role
    ├── organizationId
    └── createdAt

organizations/
└── {organizationId}/
    ├── name
    ├── createdAt
    ├── parameters/
    │   └── active
    │       ├── method
    │       ├── normalMin
    │       ├── warningMin
    │       ├── updatedAt
    │       └── updatedBy
    └── monitoring/
        └── {monitoringId}
            ├── date
            ├── financial inputs
            ├── calculated indicators
            ├── status
            ├── parameters (snapshot)
            ├── createdAt
            └── createdBy
```

Field `financial inputs` dan `calculated indicators` pada diagram adalah kelompok penjelas, bukan nama field Firestore. Nominal dan indikator tersimpan sebagai field terpisah, misalnya `cash`, `incomingInstallments`, `totalLiabilities`, `predictedBalance`, `liquidityRatio`, dan `assessmentValue`.

### Inisialisasi project Firebase baru

Lewati bagian ini jika project pengembangan sudah disiapkan oleh maintainer.

1. Buat project Firebase dan daftarkan Web App. Aktifkan Authentication dengan provider Email/Password.
2. Buat Cloud Firestore Standard dalam Production mode. Tentukan lokasi database dengan cermat.
3. Buat akun melalui Authentication → Users dan catat UID akun tersebut.
4. Di Firestore Data, buat document organisasi, misalnya `organizations/bmt-demo`, dengan `name` (string) dan `createdAt` (timestamp).
5. Buat document `organizations/bmt-demo/parameters/active` dengan `method` (string: `ratio`), `normalMin` (number: `120`), `warningMin` (number: `100`), dan `updatedAt` (timestamp). Gunakan nama field dengan kapitalisasi yang tepat.
6. Buat document `users/{uid}` menggunakan UID asli dari Authentication. Isi `email` (string), `role` (string: `admin`), `organizationId` (string: `bmt-demo`), dan `createdAt` (timestamp).
7. Uji dan publikasikan isi `firestore.rules` pada project pengembangan. Periksa konfigurasi authorized domains sesuai kebutuhan aplikasi.
8. Masukkan konfigurasi Web App ke `.env.local`, lalu jalankan aplikasi. Subcollection `monitoring` terbentuk ketika pemantauan pertama berhasil disimpan.

### Hak akses pengguna

| Operasi melalui client aplikasi | Admin | Staff | Viewer |
| :--- | :---: | :---: | :---: |
| Membaca data organisasi sendiri | ✓ | ✓ | ✓ |
| Membaca parameter aktif | ✓ | ✓ | ✓ |
| Membuat pemantauan | ✓ | ✓ | — |
| Mengubah parameter | ✓ | — | — |
| Mengubah atau menghapus riwayat | — | — | — |
| Mengubah role/profil pengguna | — | — | — |

Role aplikasi berbeda dari role IAM pada Google Cloud/Firebase Console. Pengelola project yang memiliki akses administratif ke console dapat melakukan operasi di luar batasan client rules; akses tersebut perlu dibatasi.

## Pengembangan

### Struktur source code

```text
ews-bmt/
├── public/                   # Aset statis
├── scripts/                  # Pengujian Security Rules
├── src/
│   ├── components/
│   │   ├── common/            # Komponen umum, input, status, logo
│   │   ├── layout/            # Sidebar, Header, AppLayout
│   │   └── ui/                # Komponen UI yang digunakan kembali
│   ├── config/               # Inisialisasi Firebase
│   ├── contexts/             # State autentikasi dan data organisasi
│   ├── data/                 # Data contoh dan dukungan kode lama
│   ├── hooks/                # Hook untuk mengakses context
│   ├── pages/                # Halaman aplikasi
│   ├── services/             # Autentikasi dan penyimpanan data
│   ├── tests/                # Unit test
│   ├── utils/                # Algoritma dan fungsi pendukung
│   ├── App.jsx               # Routing dan protected routes
│   └── main.jsx              # Entry point React
├── firestore.rules           # Aturan akses dan validasi Firestore
├── firebase.security-test.json
├── package.json
└── vite.config.js
```

### Peta perubahan fitur

| Kebutuhan perubahan | File atau lokasi |
| :--- | :--- |
| Judul dan teks halaman Login | `src/pages/LoginPage.jsx` |
| Nama aplikasi dan menu navigasi | `src/components/layout/Sidebar.jsx` |
| Judul bagian atas halaman | `src/components/layout/Header.jsx` |
| Ringkasan dan kartu Dashboard | `src/pages/DashboardPage.jsx` |
| Field input dan hasil pemantauan | `MonitoringInputPage.jsx`, `MonitoringResultPage.jsx`, `monitoringService.js` |
| Rumus perhitungan | `src/utils/liquidity.js` |
| Batas penilaian | Menu Pengaturan (admin); default pada `liquidity.js` |
| Riwayat, filter, dan detail | `MonitoringHistoryPage.jsx`, `MonitoringDetailPage.jsx`, `monitoringFilters.js` |
| Grafik dan statistik | `TrendsPage.jsx`, `trendAnalytics.js` |
| Login dan sesi | `authService.js`, `AuthProvider.jsx` |
| Penyimpanan data cloud | `firestoreDataService.js`, `OrganizationDataProvider.jsx` |
| Akses data dan validasi server-side | `firestore.rules` |
| Penambahan halaman | `App.jsx`, `Sidebar.jsx`, dan file halaman baru |

<details>
<summary><strong>Contoh perubahan sederhana: mengganti nama tampilan</strong></summary>

Buka `src/components/layout/Sidebar.jsx`, cari teks `EWS Likuiditas BMT`, lalu ubah bagian teks pada elemen judul. Untuk judul Login, lakukan perubahan di `src/pages/LoginPage.jsx`.

```jsx
// Sebelum
<h1 className="text-sm font-bold text-primary">
  EWS Likuiditas BMT
</h1>

// Contoh perubahan
<h1 className="text-sm font-bold text-primary">
  Nama Aplikasi Baru
</h1>
```

Simpan dan periksa hasil di localhost. Perubahan ini hanya mengubah tampilan, bukan database. Untuk latihan, jangan melakukan deployment ke website yang digunakan pengguna lain.

</details>

Perubahan rumus, schema database, atau hak akses memerlukan penyesuaian lintas modul dan pengujian ulang. Untuk perubahan kalkulasi, sesuaikan juga validasi Firestore dan test case agar tetap konsisten.

### Workflow kontribusi

1. Buat branch kerja dari versi Firebase yang menjadi acuan.
2. Lakukan perubahan terfokus di modul yang relevan.
3. Jalankan lint, unit test, dan build.
4. Uji alur terkait pada project pengembangan.
5. Ajukan pull request atau koordinasikan perubahan dengan maintainer sebelum deployment.

## Pengujian

### Quality gates

```bash
npm run lint
npm run test
npm run build
```

Unit test mencakup kalkulasi likuiditas, validasi input dan service pemantauan, filter riwayat, serta analitik tren. Sebagian unit test masih menguji service penyimpanan lokal lama; pengujian tersebut tidak menggantikan pengujian integrasi Firestore.

### Security Rules testing

Jalankan dengan Java yang kompatibel dengan Firebase Emulator (Java 21 atau lebih baru), dependency dev yang sudah terinstal, dan port emulator tersedia:

```bash
npx firebase emulators:exec --only firestore --project demo-ews-bmt-security --config firebase.security-test.json "node scripts/test-firestore-rules.mjs"
```

Konfigurasi pengujian menggunakan project demo dan emulator lokal (port `8085`). Skenario mencakup penolakan akses tanpa izin, pembatasan role, validasi nominal/rasio/status, dan perlindungan riwayat. Jangan menggunakan project produksi sebagai target pengujian ini.

## Deployment

Aplikasi menggunakan `HashRouter` dan konfigurasi Vite `base: '/ews-bmt/'` untuk hosting pada GitHub Pages.

```bash
# Build production
npm run build

# Preview build secara lokal
npm run preview
```

Untuk maintainer yang berwenang melakukan publikasi:

```bash
npm run deploy
```

Script `predeploy` menjalankan build; `gh-pages` memublikasikan isi `dist/` ke branch `gh-pages`. Konfigurasi repository pada Settings → Pages menggunakan **Deploy from a branch → gh-pages → / (root)**. Pastikan konfigurasi environment build mengarah ke project Firebase yang tepat.

Deployment frontend tidak otomatis memublikasikan Firestore Security Rules. Perubahan rules harus diuji terlebih dahulu dan dipublikasikan secara terpisah oleh pengelola Firebase.

## Keamanan dan pemeliharaan

- Aplikasi membaca profil berdasarkan Firebase UID dan menerapkan akses berdasarkan organisasi serta role.
- Firestore Security Rules pada repository memeriksa struktur data, perhitungan indikator, parameter aktif, identitas pembuat, dan timestamp pada operasi penulisan yang relevan.
- Riwayat bersifat append-only melalui client aplikasi. Perubahan parameter tidak menghapus snapshot historis.
- Jangan commit password, service account credentials, atau file environment yang mengandung informasi rahasia. Jangan gunakan Firebase Web API key untuk layanan non-Firebase yang membutuhkan key rahasia.
- Gunakan project Firebase terpisah untuk pengembangan dan pengujian. Review pembatasan API key, IAM, App Check, kuota, dependency audit, kebijakan backup, dan Security Rules yang benar-benar terpublikasi.
- Sebelum menggunakan data keuangan asli, lakukan UAT, pengujian keamanan, validasi metodologi, dan penetapan tanggung jawab pengelolaan data oleh BMT.

<details>
<summary><strong>Catatan kompatibilitas dan troubleshooting</strong></summary>

- Jika `Firebase configuration missing` muncul, periksa nama dan lokasi `.env.local`, lalu restart Vite.
- Jika login berhasil tetapi profil ditolak, periksa UID document `users/{uid}`, `organizationId`, dan `role`.
- Jika `Dokumen parameters/active belum dibuat` muncul, periksa path document parameter di dalam organisasi.
- Jika parameter tidak valid, pastikan `method`, `normalMin`, dan `warningMin` tepat, dengan tipe angka untuk ambang.
- Jika emulator gagal karena port dipakai, pilih port kosong pada `firebase.security-test.json`.
- Pada filesystem case-sensitive, periksa konsistensi `parameterservice.js` dengan import `parameterService` dalam service pemantauan. Jika berbeda, samakan kapitalisasi nama file/import melalui Git sebelum build.

</details>

## Dokumentasi dan serah terima

Paket dokumentasi proyek mencakup listing program, dokumentasi teknis, panduan pengguna, dan panduan maintenance. Dokumen dapat diperoleh dari pengelola proyek. Source code tersedia melalui repository ini; akses Firebase Console dan akun aplikasi dikelola secara terpisah.

Untuk melaporkan masalah atau meminta perubahan fitur, gunakan [GitHub Issues](https://github.com/Dzakiyaadila/ews-bmt/issues) dengan deskripsi kebutuhan, langkah reproduksi, dan hasil yang diharapkan. Jangan melampirkan data keuangan sensitif atau kredensial.

<div align="center">

**EWS Likuiditas BMT**  
*Monitor liquidity. Recognize risk. Support informed decisions.*

Developed for BMT liquidity monitoring and academic research.

</div>
