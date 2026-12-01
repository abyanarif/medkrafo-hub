-- ============================================
-- Medkrafo Hub - Full Database Setup
-- Jalankan di Supabase SQL Editor
-- ============================================

-- Drop semua tabel (urutan FK-safe)
DROP TABLE IF EXISTS "audit_logs" CASCADE;
DROP TABLE IF EXISTS "announcements" CASCADE;
DROP TABLE IF EXISTS "system_settings" CASCADE;
DROP TABLE IF EXISTS "moodboard_items" CASCADE;
DROP TABLE IF EXISTS "sop_documents" CASCADE;
DROP TABLE IF EXISTS "calendar_events" CASCADE;
DROP TABLE IF EXISTS "content_schedules" CASCADE;
DROP TABLE IF EXISTS "design_requests" CASCADE;
DROP TABLE IF EXISTS "jobdesks" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;
DROP TABLE IF EXISTS "roles" CASCADE;
DROP TABLE IF EXISTS "departments" CASCADE;

-- Drop enum lama (termasuk Role yang sudah dihapus dari schema)
DROP TYPE IF EXISTS "Role" CASCADE;
DROP TYPE IF EXISTS "AccountStatus" CASCADE;
DROP TYPE IF EXISTS "Position" CASCADE;
DROP TYPE IF EXISTS "Specialty" CASCADE;
DROP TYPE IF EXISTS "JobdeskStatus" CASCADE;
DROP TYPE IF EXISTS "Priority" CASCADE;
DROP TYPE IF EXISTS "DesignRequestStatus" CASCADE;
DROP TYPE IF EXISTS "ContentStatus" CASCADE;
DROP TYPE IF EXISTS "Platform" CASCADE;
DROP TYPE IF EXISTS "CalendarScope" CASCADE;
DROP TYPE IF EXISTS "SopCategory" CASCADE;
DROP TYPE IF EXISTS "AnnouncementType" CASCADE;

-- ── Enums ──────────────────────────────────
CREATE TYPE "AccountStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "AnnouncementType" AS ENUM ('INFO', 'WARNING', 'URGENT');
CREATE TYPE "Position" AS ENUM ('KADEP', 'WAKADEP', 'SEKRETARIS', 'BENDAHARA', 'STAFF_AHLI', 'STAFF_MUDA');
CREATE TYPE "Specialty" AS ENUM ('DESAIN_GRAFIS', 'VIDEO_EDITOR', 'FOTOGRAFER', 'COPYWRITER');
CREATE TYPE "JobdeskStatus" AS ENUM ('BACKLOG', 'IN_PROGRESS', 'DONE');
CREATE TYPE "Priority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
CREATE TYPE "DesignRequestStatus" AS ENUM ('ANTREAN', 'DIKERJAKAN', 'REVISI', 'SIAP_PUBLISH');
CREATE TYPE "ContentStatus" AS ENUM ('IDE', 'PRODUKSI', 'SCHEDULED', 'PUBLISHED');
CREATE TYPE "Platform" AS ENUM ('INSTAGRAM_FEED', 'INSTAGRAM_REELS', 'INSTAGRAM_STORY', 'TIKTOK', 'YOUTUBE', 'TWITTER', 'WEBSITE');
CREATE TYPE "CalendarScope" AS ENUM ('MEDKRAFO', 'DEPARTEMEN');
CREATE TYPE "SopCategory" AS ENUM ('ALUR_REQUEST', 'STANDAR_PUBLIKASI', 'INVENTARIS_ALAT');

-- ── Tables ─────────────────────────────────
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "nim" TEXT,
    "email" TEXT,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'STAFF',
    "accountStatus" "AccountStatus" NOT NULL DEFAULT 'PENDING',
    "position" "Position",
    "division" TEXT,
    "specialty" "Specialty",
    "contact" TEXT,
    "avatarUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "resetRequested" BOOLEAN NOT NULL DEFAULT false,
    "resetRequestedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "jobdesks" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT,
    "deadline" TIMESTAMP(3),
    "status" "JobdeskStatus" NOT NULL DEFAULT 'BACKLOG',
    "priority" "Priority" NOT NULL DEFAULT 'MEDIUM',
    "picId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "jobdesks_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "design_requests" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "requesterName" TEXT NOT NULL,
    "requesterDept" TEXT NOT NULL,
    "format" TEXT,
    "brief" TEXT NOT NULL,
    "referenceUrl" TEXT,
    "resultUrl" TEXT,
    "status" "DesignRequestStatus" NOT NULL DEFAULT 'ANTREAN',
    "revisionNotes" TEXT,
    "deadline" TIMESTAMP(3) NOT NULL,
    "picId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "design_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "content_schedules" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "platform" "Platform" NOT NULL,
    "contentPillar" TEXT,
    "caption" TEXT,
    "publishDate" TIMESTAMP(3) NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'IDE',
    "postUrl" TEXT,
    "picDesignId" TEXT,
    "picCopywriterId" TEXT,
    "jobdeskId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "content_schedules_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "calendar_events" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "scope" "CalendarScope" NOT NULL,
    "colorCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "calendar_events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "sop_documents" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" "SopCategory" NOT NULL,
    "content" TEXT NOT NULL,
    "fileUrl" TEXT,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "sop_documents_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "moodboard_items" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "colorPalette" TEXT[],
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "moodboard_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "departments" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "roles" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT 'gray',
    "isCore" BOOLEAN NOT NULL DEFAULT false,
    "isInternal" BOOLEAN NOT NULL DEFAULT true,
    "isOperational" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "system_settings" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "system_settings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT,
    "entityId" TEXT,
    "userId" TEXT,
    "userName" TEXT,
    "details" TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "announcements" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" "AnnouncementType" NOT NULL DEFAULT 'INFO',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- ── Indexes ────────────────────────────────
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");
CREATE UNIQUE INDEX "system_settings_key_key" ON "system_settings"("key");
CREATE UNIQUE INDEX "departments_name_key" ON "departments"("name");

-- ── Foreign Keys ───────────────────────────
ALTER TABLE "jobdesks" ADD CONSTRAINT "jobdesks_picId_fkey" FOREIGN KEY ("picId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "design_requests" ADD CONSTRAINT "design_requests_picId_fkey" FOREIGN KEY ("picId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "content_schedules" ADD CONSTRAINT "content_schedules_picDesignId_fkey" FOREIGN KEY ("picDesignId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "content_schedules" ADD CONSTRAINT "content_schedules_picCopywriterId_fkey" FOREIGN KEY ("picCopywriterId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "content_schedules" ADD CONSTRAINT "content_schedules_jobdeskId_fkey" FOREIGN KEY ("jobdeskId") REFERENCES "jobdesks"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "sop_documents" ADD CONSTRAINT "sop_documents_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Data Wajib (Role + Admin + Settings) ───
-- Password: admin123 (bcrypt hash)
INSERT INTO "roles" ("id", "name", "label", "color", "isCore", "isInternal", "isOperational", "order", "createdAt", "updatedAt") VALUES
  (gen_random_uuid()::text, 'ADMIN',   'Admin',   'emerald', true,  true,  false, 0, NOW(), NOW()),
  (gen_random_uuid()::text, 'BPH',     'BPH',     'blue',    false, true,  true,  1, NOW(), NOW()),
  (gen_random_uuid()::text, 'STAFF',   'Staff',   'purple',  false, true,  true,  2, NOW(), NOW()),
  (gen_random_uuid()::text, 'PEMOHON', 'Pemohon', 'gray',    false, false, false, 3, NOW(), NOW());

INSERT INTO "users" ("id", "name", "username", "password", "role", "accountStatus", "isActive", "createdAt", "updatedAt") VALUES
  (gen_random_uuid()::text, 'Admin Medkrafo', 'admin', '$2b$10$2XD.WZz.4Hs6ppUNaSZN.uwl4iZm4NrDfsfcF7QQw6ChxVKDYFnOi', 'ADMIN', 'APPROVED', true, NOW(), NOW());

INSERT INTO "system_settings" ("id", "key", "value", "createdAt", "updatedAt") VALUES
  (gen_random_uuid()::text, 'admin_whatsapp',     '', NOW(), NOW()),
  (gen_random_uuid()::text, 'org_name',           'UKM Kesehatan', NOW(), NOW()),
  (gen_random_uuid()::text, 'org_department',     'Departemen Media & Kreatif', NOW(), NOW()),
  (gen_random_uuid()::text, 'jobdesk_categories', 'Desain Poster, Video Reels, Dokumentasi Event, Copywriting, Lainnya', NOW(), NOW());

INSERT INTO "departments" ("id", "name", "order", "isActive", "createdAt", "updatedAt") VALUES
  (gen_random_uuid()::text, 'Akademik',            0, true, NOW(), NOW()),
  (gen_random_uuid()::text, 'Keilmuan',            1, true, NOW(), NOW()),
  (gen_random_uuid()::text, 'Sosial & Masyarakat', 2, true, NOW(), NOW()),
  (gen_random_uuid()::text, 'PSDM',                3, true, NOW(), NOW()),
  (gen_random_uuid()::text, 'Media & Kreatif',     4, true, NOW(), NOW()),
  (gen_random_uuid()::text, 'Kepanitiaan',         5, true, NOW(), NOW()),
  (gen_random_uuid()::text, 'BEM',                 6, true, NOW(), NOW()),
  (gen_random_uuid()::text, 'Himpunan',            7, true, NOW(), NOW()),
  (gen_random_uuid()::text, 'Lainnya',             8, true, NOW(), NOW());
