import "dotenv/config";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import type { CertificationCreateInput } from "../src/generated/prisma/models/Certification";
import type { CourseCreateInput } from "../src/generated/prisma/models/Course";
import { syncAllCertificationReadinessWithClient } from "../src/lib/cert-readiness-logic";
import {
  CATEGORY_DEFS,
  CERT_DEFS,
  COURSE_DEFS,
  INFRA_LAB_DEFS,
  PREREQ_DEFS,
  SKILL_DEFS,
} from "./seed-data";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});
type ProjectCertDelegateSeed = {
  deleteMany(args?: object): Promise<{ count: number }>;
  createMany(args: {
    data: Array<{ projectId: string; certId: string }>;
  }): Promise<{ count: number }>;
};

const prisma = new PrismaClient({ adapter }) as PrismaClient & {
  projectCert: ProjectCertDelegateSeed;
};

async function main() {
  console.log(
    "🌱 Seeding LearnOps (roadmap + AWS cert path + courses, all progress at 0)..."
  );

  await prisma.activityLog.deleteMany();
  await prisma.infraLab.deleteMany();
  await prisma.projectCert.deleteMany();
  await prisma.projectCourse.deleteMany();
  await prisma.projectSkill.deleteMany();
  await prisma.certSkill.deleteMany();
  await prisma.courseCert.deleteMany();
  await prisma.courseSkill.deleteMany();
  await prisma.skillPrereq.deleteMany();
  await prisma.project.deleteMany();
  await prisma.certification.deleteMany();
  await prisma.course.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.skillCategory.deleteMany();
  await prisma.userSettings.deleteMany();

  const categories = await Promise.all(
    CATEGORY_DEFS.map((c) =>
      prisma.skillCategory.create({
        data: {
          name: c.name,
          sortOrder: c.sortOrder,
          description: c.description,
          color: c.color,
          icon: c.icon,
        },
      })
    )
  );
  const catMap = Object.fromEntries(categories.map((x) => [x.name, x.id]));
  console.log(`  ✓ ${categories.length} skill categories`);

  const skills = await Promise.all(
    SKILL_DEFS.map((s) =>
      prisma.skill.create({
        data: {
          name: s.name,
          categoryId: catMap[s.categoryName],
          description: s.description,
          priority: s.priority,
          progress: 0,
          confidence: 0,
          status: "not_started",
        },
      })
    )
  );
  const skillMap = Object.fromEntries(skills.map((x) => [x.name, x.id]));
  console.log(`  ✓ ${skills.length} skills`);

  for (const [skillName, prereqName] of PREREQ_DEFS) {
    const sid = skillMap[skillName];
    const pid = skillMap[prereqName];
    if (sid && pid) {
      await prisma.skillPrereq.create({
        data: { skillId: sid, prereqId: pid },
      });
    }
  }
  console.log(`  ✓ ${PREREQ_DEFS.length} skill prerequisites`);

  const certs = await Promise.all(
    CERT_DEFS.map((c) => {
      const data = {
        name: c.name,
        provider: c.provider,
        level: c.level,
        pathGroup: c.pathGroup,
        pathOrder: c.pathOrder ?? undefined,
        isPrimaryTarget: c.isPrimaryTarget,
        status: "planned",
        progress: 0,
        readiness: 0,
        practiceScore: null,
        notes: c.notes,
      } satisfies Record<string, unknown>;
      return prisma.certification.create({
        data: data as CertificationCreateInput,
      });
    })
  );
  const certMap = Object.fromEntries(certs.map((x) => [x.name, x.id]));
  console.log(`  ✓ ${certs.length} certifications`);

  for (const def of CERT_DEFS) {
    const cid = certMap[def.name];
    for (const sn of def.skillNames) {
      const sid = skillMap[sn];
      if (sid) {
        await prisma.certSkill.create({ data: { certId: cid, skillId: sid } });
      }
    }
  }
  console.log("  ✓ certification ↔ skill links");

  const courses = await Promise.all(
    COURSE_DEFS.map((c) => {
      const data = {
        title: c.title,
        provider: "LearnOps",
        category: c.category,
        phase: c.phase,
        languageFocus: c.languageFocus,
        difficulty: c.difficulty,
        status: "not_started",
        progress: 0,
        estimatedHours: c.estimatedHours,
        tags: c.tags,
        notes: c.notes,
      } satisfies Record<string, unknown>;
      return prisma.course.create({ data: data as CourseCreateInput });
    })
  );
  const courseMap = Object.fromEntries(courses.map((x) => [x.title, x.id]));
  console.log(`  ✓ ${courses.length} courses`);

  for (const def of COURSE_DEFS) {
    const courseId = courseMap[def.title];
    for (const sn of def.skillNames) {
      const sid = skillMap[sn];
      if (sid) {
        await prisma.courseSkill.create({ data: { courseId, skillId: sid } });
      }
    }
    for (const cn of def.certNames) {
      const certId = certMap[cn];
      if (certId) {
        await prisma.courseCert.create({ data: { courseId, certId } });
      }
    }
  }
  console.log("  ✓ course ↔ skill and course ↔ certification links");

  for (const lab of INFRA_LAB_DEFS) {
    await prisma.infraLab.create({
      data: {
        title: lab.title,
        category: lab.category,
        status: "planned",
        progress: 0,
        notes: lab.notes ?? null,
        dateCompleted: null,
        skillId: lab.skillName ? skillMap[lab.skillName] ?? null : null,
        certificationId: lab.certName ? certMap[lab.certName] ?? null : null,
      },
    });
  }
  console.log(`  ✓ ${INFRA_LAB_DEFS.length} infra labs`);

  const projAws = await prisma.project.create({
    data: {
      title: "AWS VPC & connectivity lab",
      type: "lab",
      description: "Hands-on VPC, subnets, and routing practice",
      status: "planned",
      completeness: 0,
      technologies: "AWS,VPC",
      notes: "Link evidence toward CloudOps Engineer – Associate",
    },
  });
  const projCicd = await prisma.project.create({
    data: {
      title: "CI/CD pipeline lab",
      type: "mini_project",
      description: "Small pipeline: lint, test, artifact",
      status: "planned",
      completeness: 0,
      technologies: "GitHub Actions,Docker",
      notes: "Supports DevOps Engineer – Professional prep",
    },
  });
  const projK8s = await prisma.project.create({
    data: {
      title: "Kubernetes local cluster lab",
      type: "lab",
      description: "minikube/kind cluster with sample workloads",
      status: "planned",
      completeness: 0,
      technologies: "Kubernetes,kubectl",
      notes: "Evidence for KCNA / CKA",
    },
  });

  await prisma.projectSkill.createMany({
    data: [
      { projectId: projAws.id, skillId: skillMap["VPC & connectivity"] },
      { projectId: projAws.id, skillId: skillMap["Networking fundamentals"] },
      { projectId: projCicd.id, skillId: skillMap["CI/CD pipelines"] },
      { projectId: projCicd.id, skillId: skillMap["Docker & containers"] },
      { projectId: projK8s.id, skillId: skillMap["Deployments"] },
      { projectId: projK8s.id, skillId: skillMap["Kubernetes troubleshooting"] },
      { projectId: projK8s.id, skillId: skillMap["Containers"] },
    ],
  });

  const projMonitor = await prisma.project.create({
    data: {
      title: "Monitoring & observability mini project",
      type: "mini_project",
      description:
        "Metrics, logs, and alarms (e.g., CloudWatch-style patterns)",
      status: "planned",
      completeness: 0,
      technologies: "CloudWatch,Prometheus",
      notes: "Supports AWS DevOps Engineer – Professional readiness",
    },
  });

  await prisma.projectSkill.create({
    data: {
      projectId: projMonitor.id,
      skillId: skillMap["CloudWatch & monitoring"],
    },
  });

  await prisma.projectCert.createMany({
    data: [
      {
        projectId: projAws.id,
        certId: certMap["AWS CloudOps Engineer – Associate"],
      },
      {
        projectId: projCicd.id,
        certId: certMap["AWS DevOps Engineer – Professional"],
      },
      { projectId: projK8s.id, certId: certMap["CKA"] },
      { projectId: projK8s.id, certId: certMap["KCNA"] },
      {
        projectId: projMonitor.id,
        certId: certMap["AWS DevOps Engineer – Professional"],
      },
    ],
  });
  console.log("  ✓ sample projects + project ↔ certification links");

  await prisma.userSettings.create({
    data: {
      displayName: "DevOps Learner",
      preferredFocus: "AWS CloudOps Engineer – Associate",
      targetCertPath:
        "AWS Cloud Practitioner (optional) → AWS CloudOps Engineer – Associate → AWS DevOps Engineer – Professional",
      weeklyGoalHours: 10,
      reminderEnabled: true,
      reminderFrequency: "weekly",
      theme: "system",
    },
  });
  console.log("  ✓ user settings");

  await syncAllCertificationReadinessWithClient(prisma);
  console.log("  ✓ certification readiness synced from graph (all 0)");

  console.log("\n✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
