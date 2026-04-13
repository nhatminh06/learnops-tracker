-- AlterTable
ALTER TABLE "Course" ADD COLUMN "languageFocus" TEXT;
ALTER TABLE "Course" ADD COLUMN "phase" TEXT;

-- CreateTable
CREATE TABLE "ProjectCert" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "certId" TEXT NOT NULL,
    CONSTRAINT "ProjectCert_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ProjectCert_certId_fkey" FOREIGN KEY ("certId") REFERENCES "Certification" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Certification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "provider" TEXT,
    "level" TEXT,
    "pathGroup" TEXT,
    "pathOrder" INTEGER,
    "isPrimaryTarget" BOOLEAN NOT NULL DEFAULT false,
    "targetDate" DATETIME,
    "examDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'planned',
    "progress" INTEGER NOT NULL DEFAULT 0,
    "readiness" INTEGER NOT NULL DEFAULT 0,
    "cost" REAL,
    "expirationDate" DATETIME,
    "renewalNeeded" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "studyResources" TEXT,
    "practiceScore" INTEGER,
    "proofUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Certification" ("cost", "createdAt", "examDate", "expirationDate", "id", "level", "name", "notes", "practiceScore", "proofUrl", "provider", "readiness", "renewalNeeded", "status", "studyResources", "targetDate", "updatedAt") SELECT "cost", "createdAt", "examDate", "expirationDate", "id", "level", "name", "notes", "practiceScore", "proofUrl", "provider", "readiness", "renewalNeeded", "status", "studyResources", "targetDate", "updatedAt" FROM "Certification";
DROP TABLE "Certification";
ALTER TABLE "new_Certification" RENAME TO "Certification";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCert_projectId_certId_key" ON "ProjectCert"("projectId", "certId");
