# Product Requirements Document (PRD): Medkrafo ERP Web App

## 1. Ringkasan Proyek
Aplikasi web ERP internal untuk mengelola alur kerja, aset kreatif, dan jadwal Departemen Media & Kreatif (Medkrafo) dalam sebuah organisasi. Aplikasi ini wajib kompatibel untuk deployment serverless di **Vercel**.

## 2. Tech Stack Wajib
- **Framework:** Next.js 15+ (App Router), TypeScript
- **Styling & UI:** Tailwind CSS, shadcn/ui, Lucide React Icons
- **Database & Auth:** Supabase (PostgreSQL) + Prisma ORM
- **Storage:** Supabase Storage (untuk upload brief desain, hasil desain, moodboard, dan file SOP)
- **Komponen Khusus:**
  - `@fullcalendar/react` (Kalender Kerja & Kalender Besar)
  - `@hello-pangea/dnd` (Kanban Board Request Desain)
  - `react-masonry-css` (Grid Moodboard)

## 3. Role & Hak Akses (RBAC)
1. **BPH (Badan Pengurus Harian):** Akses penuh (CRUD semua modul, mengelola data staff/BPH, menambah/mengedit SOP, membuat master jobdesk, menyetujui jadwal).
2. **Staff Medkrafo:** Mengubah status request desain, menginput/mengupdate jadwal konten, menambah item moodboard, melihat kalender dan SOP.
3. **Pemohon (Departemen Lain / Umum):** Hanya bisa mengakses form publik/internal untuk mengajukan *Request Desain* dan melacak status antrean desainnya tanpa bisa mengubah status internal.

## 4. Spesifikasi Modul & Fitur Utama

### A. Manajemen Jobdesk & Master Tugas
- Form dinamis untuk menambahkan dan menginput kategori/item jobdesk Medkrafo (misal: Desain Poster, Video Reels, Dokumentasi Event, Copywriting).
- Setiap item jobdesk dapat ditugaskan (assign) ke Staff/BPH tertentu dengan tenggat waktu (*deadline*) dan bobot/prioritas.

### B. Tracking Request Desain (Kanban + List View)
- **Form Pengajuan:** Nama pemohon, departemen/divisi asal, judul desain, ukuran/format, deskripsi brief, link/upload referensi, dan deadline.
- **Status Pipeline (4 Kolom Kanban):**
  1. `ANTREAN` (Baru masuk, belum diambil)
  2. `DIKERJAKAN` (Sedang diproses oleh PIC)
  3. `REVISI` (Ada catatan perbaikan dari pemohon/BPH)
  4. `SIAP_PUBLISH` (Final, link/file hasil desain tersedia)
- Fitur catatan revisi dan pemilihan PIC (Person in Charge) dari database Staff.

### C. Tracking Jadwal Konten (Content Planner)
- Tabel & filter jadwal publikasi konten media sosial (Instagram Feed, Reels, Story, TikTok, YouTube, dll).
- Atribut: Judul Konten, Platform, Pilar Konten, Caption/Copywriting, PIC Desain, PIC Copywriter, Tanggal Tayang, Status (`IDE`, `PRODUKSI`, `SCHEDULED`, `PUBLISHED`), dan Link Postingan.

### D. Kalender Kerja Medkrafo & Kalender Besar Departemen
- **Kalender Kerja Medkrafo:** Menampilkan deadline *request desain*, jadwal *upload konten*, dan jadwal *shooting/liputan* internal Medkrafo.
- **Kalender Besar Departemen:** Menampilkan agenda besar seluruh departemen/organisasi (rapat pleno, proker besar, hari besar nasional/kampus) sebagai acuan sinkronisasi konten.
- Terdapat *toggle/filter* untuk menggabungkan atau memisahkan kedua layer kalender tersebut.

### E. Manajemen Data Staff & BPH
- Direktori anggota departemen: Nama Lengkap, NIM/ID, Jabatan (Kadep, Wakadep, Sekretaris, Bendahara, Staff Ahli, Staff Muda), Spesialisasi (Desain Grafis, Video Editor, Fotografer, Copywriter), Kontak (WhatsApp/Instagram), Status Keaktifan, dan Statistik Beban Kerja (jumlah tugas aktif).

### F. SOP & Moodboard Desain
- **SOP Departemen:** Daftar dokumen SOP terstruktur (Rich Text / Markdown viewer + lampiran PDF) dengan kategori (Alur Request, Standar Publikasi, Inventaris Alat).
- **Moodboard Desain:** Galeri visual bergaya Masonry Grid berisi referensi desain, tipografi, dan *color palette* (dengan fitur *one-click copy hex code*) yang dikelompokkan berdasarkan tema/proker.

## 5. Skema Database (Prisma Reference)
Buat model utama berikut di `prisma/schema.prisma`:
- `User` (id, name, email, role, position, division, specialty, contact, avatarUrl, isActive)
- `Jobdesk` (id, title, category, description, deadline, status, priority, picId, createdAt)
- `DesignRequest` (id, title, requesterName, requesterDept, brief, referenceUrl, resultUrl, status, revisionNotes, deadline, picId, createdAt, updatedAt)
- `ContentSchedule` (id, title, platform, contentType, caption, publishDate, status, postUrl, picId, jobdeskId)
- `CalendarEvent` (id, title, description, startDate, endDate, scope [`MEDKRAFO` | `DEPARTEMEN`], colorCode)
- `SopDocument` (id, title, category, content, fileUrl, updatedBy, updatedAt)
- `MoodboardItem` (id, title, category, imageUrl, sourceUrl, colorPalette [String[]], notes, createdAt)

## 6. Aturan UI/UX & Kualitas Kode
- Desain modern, bersih, responsif (mobile-friendly untuk cek cepat lewat HP saat rapat/liputan), dan mendukung Dark/Light mode.
- Gunakan Server Actions untuk mutasi data dengan validasi `zod`.
- Pastikan tidak ada error saat menjalankan `npm run build` agar siap langsung di-push ke Vercel.