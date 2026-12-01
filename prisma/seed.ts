import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const defaultPassword = await bcrypt.hash("medkrafo123", 10);
  const adminPassword = await bcrypt.hash(
    process.env.ADMIN_PASSWORD || "admin123",
    10
  );

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.systemSetting.deleteMany();
  await prisma.moodboardItem.deleteMany();
  await prisma.sopDocument.deleteMany();
  await prisma.calendarEvent.deleteMany();
  await prisma.contentSchedule.deleteMany();
  await prisma.designRequest.deleteMany();
  await prisma.jobdesk.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();
  await prisma.department.deleteMany();

  // ── Roles ───────────────────────────────────────────
  await prisma.role.createMany({
    data: [
      { name: "ADMIN", label: "Admin", color: "emerald", isCore: true, isInternal: true, isOperational: false, order: 0 },
      { name: "BPH", label: "BPH", color: "blue", isCore: false, isInternal: true, isOperational: true, order: 1 },
      { name: "STAFF", label: "Staff", color: "purple", isCore: false, isInternal: true, isOperational: true, order: 2 },
      { name: "PEMOHON", label: "Pemohon", color: "gray", isCore: false, isInternal: false, isOperational: false, order: 3 },
    ],
  });

  // ── Departments ──────────────────────────────────────
  await prisma.department.createMany({
    data: [
      { name: "Akademik", order: 0 },
      { name: "Keilmuan", order: 1 },
      { name: "Sosial & Masyarakat", order: 2 },
      { name: "PSDM", order: 3 },
      { name: "Media & Kreatif", order: 4 },
      { name: "Kepanitiaan", order: 5 },
      { name: "BEM", order: 6 },
      { name: "Himpunan", order: 7 },
      { name: "Lainnya", order: 8 },
    ],
  });

  // ── System Settings ─────────────────────────────────
  await prisma.systemSetting.createMany({
    data: [
      { key: "admin_whatsapp", value: "6281234567890" },
      { key: "org_name", value: "UKM Kesehatan" },
      { key: "org_department", value: "Departemen Media & Kreatif" },
      { key: "jobdesk_categories", value: "Desain Poster, Video Reels, Dokumentasi Event, Copywriting, Lainnya" },
    ],
  });

  // ── Admin Account ───────────────────────────────────
  await prisma.user.create({
    data: {
      name: "Admin Medkrafo",
      username: "admin",
      email: "admin@medkrafo.org",
      password: adminPassword,
      role: "ADMIN",
      accountStatus: "APPROVED",
      division: "Media & Kreatif",
      isActive: true,
    },
  });

  // ── Users: BPH ───────────────────────────────────────
  const kadep = await prisma.user.create({
    data: {
      name: "Ahmad Fauzan",
      username: "fauzan",
      email: "fauzan@medkrafo.org",
      password: defaultPassword,
      role: "BPH",
      accountStatus: "APPROVED",
      position: "KADEP",
      division: "Media & Kreatif",
      specialty: "DESAIN_GRAFIS",
      contact: "081234567890",
      avatarUrl: null,
      isActive: true,
    },
  });

  const wakadep = await prisma.user.create({
    data: {
      name: "Siti Nurhaliza",
      username: "siti",
      email: "siti@medkrafo.org",
      password: defaultPassword,
      role: "BPH",
      accountStatus: "APPROVED",
      position: "WAKADEP",
      division: "Media & Kreatif",
      specialty: "VIDEO_EDITOR",
      contact: "081234567891",
      isActive: true,
    },
  });

  const sekretaris = await prisma.user.create({
    data: {
      name: "Rizky Pratama",
      username: "rizky",
      email: "rizky@medkrafo.org",
      password: defaultPassword,
      role: "BPH",
      accountStatus: "APPROVED",
      position: "SEKRETARIS",
      division: "Media & Kreatif",
      specialty: "COPYWRITER",
      contact: "081234567892",
      isActive: true,
    },
  });

  const bendahara = await prisma.user.create({
    data: {
      name: "Dina Maharani",
      username: "dina",
      email: "dina@medkrafo.org",
      password: defaultPassword,
      role: "BPH",
      accountStatus: "APPROVED",
      position: "BENDAHARA",
      division: "Media & Kreatif",
      contact: "081234567893",
      isActive: true,
    },
  });

  // ── Users: Staff ─────────────────────────────────────
  const staffDesign1 = await prisma.user.create({
    data: {
      name: "Bayu Aditya",
      username: "bayu",
      email: "bayu@medkrafo.org",
      password: defaultPassword,
      role: "STAFF",
      accountStatus: "APPROVED",
      position: "STAFF_AHLI",
      division: "Media & Kreatif",
      specialty: "DESAIN_GRAFIS",
      contact: "081345678901",
      isActive: true,
    },
  });

  const staffDesign2 = await prisma.user.create({
    data: {
      name: "Citra Dewi",
      username: "citra",
      email: "citra@medkrafo.org",
      password: defaultPassword,
      role: "STAFF",
      accountStatus: "APPROVED",
      position: "STAFF_MUDA",
      division: "Media & Kreatif",
      specialty: "DESAIN_GRAFIS",
      contact: "081345678902",
      isActive: true,
    },
  });

  const staffVideo = await prisma.user.create({
    data: {
      name: "Eko Saputra",
      username: "eko",
      email: "eko@medkrafo.org",
      password: defaultPassword,
      role: "STAFF",
      accountStatus: "APPROVED",
      position: "STAFF_AHLI",
      division: "Media & Kreatif",
      specialty: "VIDEO_EDITOR",
      contact: "081345678903",
      isActive: true,
    },
  });

  const staffFoto = await prisma.user.create({
    data: {
      name: "Farah Aulia",
      username: "farah",
      email: "farah@medkrafo.org",
      password: defaultPassword,
      role: "STAFF",
      accountStatus: "APPROVED",
      position: "STAFF_MUDA",
      division: "Media & Kreatif",
      specialty: "FOTOGRAFER",
      contact: "081345678904",
      isActive: true,
    },
  });

  const staffCopy = await prisma.user.create({
    data: {
      name: "Galih Ramadhan",
      username: "galih",
      email: "galih@medkrafo.org",
      password: defaultPassword,
      role: "STAFF",
      accountStatus: "APPROVED",
      position: "STAFF_MUDA",
      division: "Media & Kreatif",
      specialty: "COPYWRITER",
      contact: "081345678905",
      isActive: true,
    },
  });

  const staffDesign3 = await prisma.user.create({
    data: {
      name: "Hana Safitri",
      username: "hana",
      email: "hana@medkrafo.org",
      password: defaultPassword,
      role: "STAFF",
      accountStatus: "APPROVED",
      position: "STAFF_MUDA",
      division: "Media & Kreatif",
      specialty: "DESAIN_GRAFIS",
      contact: "081345678906",
      isActive: false,
    },
  });

  // ── Jobdesks ─────────────────────────────────────────
  const jobdeskPoster = await prisma.jobdesk.create({
    data: {
      title: "Desain Poster Seminar Nasional AI",
      category: "Desain Poster",
      description: "Poster portrait A3 untuk Seminar Nasional AI & Healthcare",
      deadline: new Date("2027-01-15"),
      status: "IN_PROGRESS",
      priority: "HIGH",
      picId: staffDesign1.id,
    },
  });

  const jobdeskReels = await prisma.jobdesk.create({
    data: {
      title: "Video Reels Recap Workshop IoT",
      category: "Video Reels",
      description: "Reels 60 detik recap acara Workshop IoT kemarin",
      deadline: new Date("2026-12-10"),
      status: "IN_PROGRESS",
      priority: "URGENT",
      picId: staffVideo.id,
    },
  });

  await prisma.jobdesk.create({
    data: {
      title: "Dokumentasi Foto Musyawarah Besar",
      category: "Dokumentasi Event",
      description: "Foto event + editing untuk arsip dan konten medsos",
      deadline: new Date("2026-12-20"),
      status: "BACKLOG",
      priority: "MEDIUM",
      picId: staffFoto.id,
    },
  });

  const jobdeskCopy = await prisma.jobdesk.create({
    data: {
      title: "Copywriting Series Edukasi Kesehatan",
      category: "Copywriting",
      description: "Caption 5 post series edukasi kesehatan mental mahasiswa",
      deadline: new Date("2026-12-15"),
      status: "IN_PROGRESS",
      priority: "MEDIUM",
      picId: staffCopy.id,
    },
  });

  await prisma.jobdesk.create({
    data: {
      title: "Desain Feed Carousel Profil Departemen",
      category: "Desain Poster",
      description: "Carousel 5 slide tentang profil & visi misi departemen",
      deadline: new Date("2027-01-05"),
      status: "BACKLOG",
      priority: "LOW",
      picId: staffDesign2.id,
    },
  });

  await prisma.jobdesk.create({
    data: {
      title: "Editing Video Company Profile",
      category: "Video Reels",
      description: "Video 3 menit profil departemen untuk YouTube",
      deadline: new Date("2027-02-01"),
      status: "BACKLOG",
      priority: "HIGH",
      picId: staffVideo.id,
    },
  });

  // ── Design Requests (Antrean) ─────────────────────────
  await prisma.designRequest.create({
    data: {
      title: "Banner Lomba Karya Tulis Ilmiah",
      requesterName: "Departemen Akademik",
      requesterDept: "Akademik",
      format: "1080x1080 Instagram Feed",
      brief: "Banner pengumuman lomba KTI tingkat nasional. Warna dominan biru-emas. Include logo sponsor.",
      referenceUrl: "https://example.com/ref-banner",
      status: "ANTREAN",
      deadline: new Date("2026-12-18"),
    },
  });

  await prisma.designRequest.create({
    data: {
      title: "Poster Donor Darah",
      requesterName: "Departemen Sosial",
      requesterDept: "Sosial & Masyarakat",
      format: "A3 Portrait",
      brief: "Poster ajakan donor darah. Target: mahasiswa. Nuansa merah-putih. Tanggal event: 25 Desember.",
      status: "ANTREAN",
      deadline: new Date("2026-12-20"),
    },
  });

  await prisma.designRequest.create({
    data: {
      title: "Desain Sertifikat Workshop",
      requesterName: "Departemen Keilmuan",
      requesterDept: "Keilmuan",
      format: "A4 Landscape",
      brief: "Sertifikat peserta dan pemateri Workshop Data Science. Template yang elegan.",
      status: "DIKERJAKAN",
      deadline: new Date("2026-12-12"),
      picId: staffDesign1.id,
    },
  });

  await prisma.designRequest.create({
    data: {
      title: "Instagram Story Countdown Seminar",
      requesterName: "Panitia Seminar Nasional",
      requesterDept: "Kepanitiaan",
      format: "1080x1920 Story",
      brief: "Series 3 story countdown H-3, H-2, H-1 seminar nasional. Warna sesuai branding event.",
      status: "DIKERJAKAN",
      deadline: new Date("2026-12-10"),
      picId: staffDesign2.id,
    },
  });

  await prisma.designRequest.create({
    data: {
      title: "Logo Acara Charity Run",
      requesterName: "BEM Fakultas",
      requesterDept: "BEM",
      format: "PNG Transparent, min 2000x2000",
      brief: "Logo event Charity Run 5K. Konsep: sporty, fun, inklusif. Warna cerah.",
      referenceUrl: "https://example.com/ref-logo",
      status: "REVISI",
      revisionNotes: "Tolong perbesar tulisan nama event-nya. Font kurang terbaca dari jauh.",
      deadline: new Date("2026-12-15"),
      picId: staffDesign1.id,
    },
  });

  await prisma.designRequest.create({
    data: {
      title: "Poster Open Recruitment Staff",
      requesterName: "Ahmad Fauzan",
      requesterDept: "Media & Kreatif",
      format: "1080x1350 Portrait",
      brief: "Poster oprec staff baru Medkrafo. Desain fresh, target anak muda, warna branding departemen.",
      resultUrl: "https://example.com/result-oprec",
      status: "SIAP_PUBLISH",
      deadline: new Date("2026-12-05"),
      picId: staffDesign2.id,
    },
  });

  await prisma.designRequest.create({
    data: {
      title: "Thumbnail YouTube Tutorial Editing",
      requesterName: "Departemen PSDM",
      requesterDept: "PSDM",
      format: "1280x720 Landscape",
      brief: "Thumbnail menarik untuk video tutorial basic editing di Canva. Style: clickbait tapi profesional.",
      status: "SIAP_PUBLISH",
      resultUrl: "https://example.com/result-thumb",
      deadline: new Date("2026-12-08"),
      picId: staffDesign1.id,
    },
  });

  // ── Content Schedules ─────────────────────────────────
  await prisma.contentSchedule.createMany({
    data: [
      {
        title: "Post Recap Workshop IoT",
        platform: "INSTAGRAM_FEED",
        contentPillar: "Event Coverage",
        caption: "Terima kasih kepada seluruh peserta Workshop IoT! 🎉 Semoga ilmunya bermanfaat.",
        publishDate: new Date("2026-12-11"),
        status: "PRODUKSI",
        picDesignId: staffDesign1.id,
        picCopywriterId: staffCopy.id,
        jobdeskId: jobdeskReels.id,
      },
      {
        title: "Reels Behind The Scene Workshop",
        platform: "INSTAGRAM_REELS",
        contentPillar: "Event Coverage",
        caption: "Di balik layar persiapan Workshop IoT 🎬",
        publishDate: new Date("2026-12-12"),
        status: "PRODUKSI",
        picDesignId: staffVideo.id,
        picCopywriterId: staffCopy.id,
      },
      {
        title: "Edukasi: Pentingnya Kesehatan Mental #1",
        platform: "INSTAGRAM_FEED",
        contentPillar: "Edukasi",
        caption: "Kesehatan mental sama pentingnya dengan kesehatan fisik. Yuk, kenali tanda-tandanya!",
        publishDate: new Date("2026-12-14"),
        status: "IDE",
        picDesignId: staffDesign2.id,
        picCopywriterId: staffCopy.id,
        jobdeskId: jobdeskCopy.id,
      },
      {
        title: "Edukasi: Kesehatan Mental #2 - Tips Manage Stress",
        platform: "INSTAGRAM_FEED",
        contentPillar: "Edukasi",
        caption: "5 tips manage stress saat deadline menumpuk 📝",
        publishDate: new Date("2026-12-16"),
        status: "IDE",
        picDesignId: staffDesign2.id,
        picCopywriterId: staffCopy.id,
        jobdeskId: jobdeskCopy.id,
      },
      {
        title: "Story Countdown Seminar Nasional H-3",
        platform: "INSTAGRAM_STORY",
        contentPillar: "Event Promo",
        publishDate: new Date("2026-12-10"),
        status: "SCHEDULED",
        picDesignId: staffDesign2.id,
      },
      {
        title: "TikTok Day in The Life Staff Medkrafo",
        platform: "TIKTOK",
        contentPillar: "Behind The Scene",
        caption: "Sehari jadi staff Medkrafo itu kayak gimana sih? 👀",
        publishDate: new Date("2026-12-18"),
        status: "IDE",
        picDesignId: staffVideo.id,
        picCopywriterId: staffCopy.id,
      },
      {
        title: "Poster Seminar Nasional AI - Feed",
        platform: "INSTAGRAM_FEED",
        contentPillar: "Event Promo",
        caption: "🚀 Seminar Nasional AI & Healthcare | 15 Januari 2027 | Registrasi dibuka!",
        publishDate: new Date("2027-01-05"),
        status: "IDE",
        picDesignId: staffDesign1.id,
        picCopywriterId: sekretaris.id,
        jobdeskId: jobdeskPoster.id,
      },
      {
        title: "Post Ucapan Tahun Baru",
        platform: "INSTAGRAM_FEED",
        contentPillar: "Seasonal",
        caption: "Selamat Tahun Baru 2027! 🎆 Semoga tahun ini penuh prestasi.",
        publishDate: new Date("2027-01-01"),
        status: "SCHEDULED",
        picDesignId: staffDesign1.id,
        picCopywriterId: staffCopy.id,
      },
    ],
  });

  // ── Calendar Events ───────────────────────────────────
  await prisma.calendarEvent.createMany({
    data: [
      {
        title: "Deadline Reels Workshop IoT",
        startDate: new Date("2026-12-10"),
        endDate: new Date("2026-12-10"),
        scope: "MEDKRAFO",
        colorCode: "#ef4444",
      },
      {
        title: "Rapat Evaluasi Konten Bulanan",
        description: "Evaluasi performa konten November & planning Desember",
        startDate: new Date("2026-12-05T09:00:00"),
        endDate: new Date("2026-12-05T11:00:00"),
        scope: "MEDKRAFO",
        colorCode: "#3b82f6",
      },
      {
        title: "Shooting Konten Profil Departemen",
        description: "Lokasi: Gedung A Lt.3, bawa semua equipment",
        startDate: new Date("2026-12-13T13:00:00"),
        endDate: new Date("2026-12-13T17:00:00"),
        scope: "MEDKRAFO",
        colorCode: "#8b5cf6",
      },
      {
        title: "Deadline Poster Seminar Nasional",
        startDate: new Date("2027-01-15"),
        endDate: new Date("2027-01-15"),
        scope: "MEDKRAFO",
        colorCode: "#ef4444",
      },
      {
        title: "Workshop Internal: Figma for Beginners",
        description: "Pelatihan Figma untuk staff baru",
        startDate: new Date("2026-12-19T14:00:00"),
        endDate: new Date("2026-12-19T16:00:00"),
        scope: "MEDKRAFO",
        colorCode: "#10b981",
      },
      {
        title: "Review Desain Mingguan",
        description: "Review progress desain ongoing",
        startDate: new Date("2026-12-09T10:00:00"),
        endDate: new Date("2026-12-09T11:00:00"),
        scope: "MEDKRAFO",
        colorCode: "#f59e0b",
      },
      {
        title: "Rapat Pleno BEM",
        description: "Rapat pleno seluruh departemen",
        startDate: new Date("2026-12-07T18:00:00"),
        endDate: new Date("2026-12-07T21:00:00"),
        scope: "DEPARTEMEN",
        colorCode: "#6366f1",
      },
      {
        title: "Musyawarah Besar Tahunan",
        description: "Mubes tahunan organisasi - wajib hadir seluruh anggota",
        startDate: new Date("2026-12-20T08:00:00"),
        endDate: new Date("2026-12-20T17:00:00"),
        scope: "DEPARTEMEN",
        colorCode: "#dc2626",
      },
      {
        title: "Seminar Nasional AI & Healthcare",
        description: "Event flagship kolaborasi dengan Dept. Keilmuan",
        startDate: new Date("2027-01-15T08:00:00"),
        endDate: new Date("2027-01-15T16:00:00"),
        scope: "DEPARTEMEN",
        colorCode: "#0ea5e9",
      },
      {
        title: "Charity Run 5K",
        description: "Acara charity run BEM Fakultas",
        startDate: new Date("2027-01-20T06:00:00"),
        endDate: new Date("2027-01-20T12:00:00"),
        scope: "DEPARTEMEN",
        colorCode: "#22c55e",
      },
      {
        title: "Hari Pendidikan Nasional",
        startDate: new Date("2027-05-02"),
        endDate: new Date("2027-05-02"),
        scope: "DEPARTEMEN",
        colorCode: "#f97316",
      },
      {
        title: "Dies Natalis Kampus",
        description: "Rangkaian acara perayaan ulang tahun kampus",
        startDate: new Date("2027-03-10T07:00:00"),
        endDate: new Date("2027-03-12T22:00:00"),
        scope: "DEPARTEMEN",
        colorCode: "#a855f7",
      },
      {
        title: "Workshop Leadership BEM",
        description: "Workshop kepemimpinan untuk pengurus BEM",
        startDate: new Date("2026-12-28T09:00:00"),
        endDate: new Date("2026-12-28T15:00:00"),
        scope: "DEPARTEMEN",
        colorCode: "#14b8a6",
      },
      {
        title: "Libur Natal & Tahun Baru",
        startDate: new Date("2026-12-25"),
        endDate: new Date("2027-01-01"),
        scope: "DEPARTEMEN",
        colorCode: "#64748b",
      },
    ],
  });

  // ── SOP Documents ─────────────────────────────────────
  await prisma.sopDocument.create({
    data: {
      title: "SOP Alur Request Desain",
      category: "ALUR_REQUEST",
      content: `# SOP Alur Request Desain Medkrafo

## 1. Tujuan
Mengatur alur pengajuan dan pengerjaan request desain agar tertib dan terukur.

## 2. Ruang Lingkup
Seluruh request desain yang masuk ke Departemen Media & Kreatif dari internal maupun eksternal.

## 3. Prosedur
1. **Pemohon** mengisi form request desain dengan lengkap (judul, brief, format, deadline, referensi).
2. Request masuk ke kolom **ANTREAN** di Kanban Board.
3. **Kadep/Wakadep** melakukan assignment PIC berdasarkan beban kerja dan spesialisasi.
4. PIC memindahkan status ke **DIKERJAKAN** dan mulai mengerjakan.
5. Jika ada revisi, pemohon/BPH memberikan catatan dan status berubah ke **REVISI**.
6. Setelah final, PIC upload hasil dan status menjadi **SIAP PUBLISH**.
7. Waktu pengerjaan standar: **3-5 hari kerja** (desain sederhana), **7-14 hari** (desain kompleks).

## 4. Catatan
- Request tanpa brief lengkap akan dikembalikan ke pemohon.
- Deadline minimal H-5 sebelum tanggal pakai.`,
      updatedById: kadep.id,
    },
  });

  await prisma.sopDocument.create({
    data: {
      title: "SOP Standar Publikasi Konten Media Sosial",
      category: "STANDAR_PUBLIKASI",
      content: `# SOP Standar Publikasi Konten Media Sosial

## 1. Tujuan
Memastikan setiap konten yang dipublikasikan memenuhi standar kualitas dan branding departemen.

## 2. Checklist Sebelum Publish
- [ ] Visual sesuai panduan brand (warna, font, logo placement)
- [ ] Caption sudah proofread (typo, tata bahasa, hashtag)
- [ ] Mention/tag akun relevan sudah benar
- [ ] Ukuran & format sesuai platform
- [ ] Approval dari Kadep/Wakadep untuk konten sensitif

## 3. Jadwal Posting Optimal
| Platform | Waktu Terbaik |
|----------|--------------|
| IG Feed  | 11.00-13.00 / 18.00-20.00 |
| IG Story | 08.00-09.00 / 20.00-22.00 |
| TikTok   | 12.00-14.00 / 19.00-21.00 |
| YouTube  | Sabtu/Minggu 10.00-12.00  |

## 4. Arsip
Semua konten wajib diarsipkan di Google Drive departemen dalam folder tahun/bulan.`,
      updatedById: wakadep.id,
    },
  });

  // ── Moodboard Items ───────────────────────────────────
  await prisma.moodboardItem.createMany({
    data: [
      {
        title: "Gradient Abstract Poster Style",
        category: "Seminar Nasional",
        imageUrl: "https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=400",
        colorPalette: ["#667eea", "#764ba2", "#f093fb"],
        notes: "Referensi gaya poster event formal dengan gradient modern",
      },
      {
        title: "Bold Typography Layout",
        category: "Seminar Nasional",
        imageUrl: "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400",
        colorPalette: ["#1a1a2e", "#16213e", "#0f3460", "#e94560"],
        notes: "Tipografi bold untuk headline poster",
      },
      {
        title: "Pastel Minimalist Feed",
        category: "Konten Edukasi",
        imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400",
        colorPalette: ["#ffecd2", "#fcb69f", "#a8e6cf", "#dcedc1"],
        notes: "Palet warna pastel untuk konten edukasi ringan",
      },
      {
        title: "Dark Mode UI Reference",
        category: "Branding",
        imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400",
        colorPalette: ["#0f172a", "#1e293b", "#38bdf8", "#f8fafc"],
        notes: "Referensi dark mode untuk desain UI-related content",
      },
      {
        title: "Event Photography Style",
        category: "Dokumentasi",
        imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400",
        colorPalette: ["#f59e0b", "#fbbf24", "#1f2937"],
        notes: "Gaya editing foto event: warm tone, high contrast",
      },
      {
        title: "Neon Glow Social Media",
        category: "Open Recruitment",
        imageUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400",
        colorPalette: ["#7c3aed", "#ec4899", "#06b6d4"],
        notes: "Glow neon effect cocok untuk poster oprec yang eye-catching",
      },
      {
        title: "Clean Corporate Palette",
        category: "Branding",
        imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
        colorPalette: ["#1e40af", "#3b82f6", "#dbeafe", "#ffffff"],
        notes: "Palet warna utama branding departemen",
      },
      {
        title: "Retro Pop Color Scheme",
        category: "Konten Fun",
        imageUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400",
        colorPalette: ["#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3"],
        notes: "Warna pop retro untuk konten fun & interaktif",
      },
    ],
  });

  // ── Announcements ──────────────────────────────────
  const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  await prisma.announcement.createMany({
    data: [
      {
        title: "Selamat Datang di Medkrafo Hub!",
        message: "Platform ERP baru untuk Departemen Media & Kreatif. Silakan eksplorasi fitur-fitur yang tersedia.",
        type: "INFO",
        isActive: true,
        createdById: admin?.id ?? null,
      },
      {
        title: "Deadline Submit Konten Desember",
        message: "Seluruh konten untuk bulan Desember harus sudah masuk sebelum tanggal 20 Desember 2026.",
        type: "WARNING",
        isActive: true,
        startsAt: new Date("2026-12-01"),
        endsAt: new Date("2026-12-20"),
        createdById: admin?.id ?? null,
      },
    ],
  });

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
