-- AlterTable
ALTER TABLE "Project" ADD COLUMN "githubRepoName" TEXT;
ALTER TABLE "Project" ADD COLUMN "githubRepoUrl" TEXT;
ALTER TABLE "Project" ADD COLUMN "githubLastUpdatedAt" DATETIME;

-- CreateTable
CREATE TABLE "InfraLab" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "skillId" TEXT,
    "certificationId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'planned',
    "progress" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "dateCompleted" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "InfraLab_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "InfraLab_certificationId_fkey" FOREIGN KEY ("certificationId") REFERENCES "Certification" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
