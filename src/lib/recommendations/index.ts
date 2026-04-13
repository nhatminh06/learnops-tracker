import { db } from "@/lib/db";

export interface Recommendation {
  id: string;
  title: string;
  explanation: string;
  priority: "low" | "medium" | "high" | "critical";
  category: string;
  actionType?: string;
  entityId?: string;
  entityType?: string;
}

const PRIORITY_ORDER: Record<Recommendation["priority"], number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

async function checkPrerequisites(): Promise<Recommendation[]> {
  const recommendations: Recommendation[] = [];
  const skills = await db.skill.findMany({
    where: { progress: { gt: 0 } },
    include: {
      prerequisites: {
        include: { prereq: true },
      },
    },
  });

  for (const skill of skills) {
    for (const prereqLink of skill.prerequisites) {
      if (prereqLink.prereq.progress < 70) {
        recommendations.push({
          id: crypto.randomUUID(),
          title: `Complete prerequisite: ${prereqLink.prereq.name}`,
          explanation: `"${prereqLink.prereq.name}" is a prerequisite for "${skill.name}" but is only ${prereqLink.prereq.progress}% complete. Finish it first for a stronger foundation.`,
          priority: "high",
          category: "skills",
          actionType: "update_skill",
          entityId: prereqLink.prereq.id,
          entityType: "skill",
        });
      }
    }
  }

  return recommendations;
}

async function checkNearlyCompleteCourses(): Promise<Recommendation[]> {
  const courses = await db.course.findMany({
    where: {
      progress: { gt: 70 },
      status: { not: "completed" },
    },
  });

  return courses.map((course) => ({
    id: crypto.randomUUID(),
    title: `Finish course: ${course.title}`,
    explanation: `You're ${course.progress}% through "${course.title}". A small push will get you to completion!`,
    priority: "medium" as const,
    category: "courses",
    actionType: "update_course",
    entityId: course.id,
    entityType: "course",
  }));
}

async function checkUrgentCertifications(): Promise<Recommendation[]> {
  const recommendations: Recommendation[] = [];
  const now = new Date();
  const sixtyDaysFromNow = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);

  const certs = await db.certification.findMany({
    where: {
      targetDate: { lte: sixtyDaysFromNow, gte: now },
      readiness: { lt: 50 },
      status: { in: ["studying", "scheduled"] },
    },
  });

  for (const cert of certs) {
    const daysLeft = Math.ceil(
      (cert.targetDate!.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    recommendations.push({
      id: crypto.randomUUID(),
      title: `Urgent: ${cert.name} exam approaching`,
      explanation: `Your target date for "${cert.name}" is in ${daysLeft} days but readiness is only ${cert.readiness}%. Intensify your study plan.`,
      priority: "critical",
      category: "certifications",
      actionType: "update_certification",
      entityId: cert.id,
      entityType: "certification",
    });
  }

  return recommendations;
}

async function checkSkillsWithoutProjects(): Promise<Recommendation[]> {
  const skills = await db.skill.findMany({
    where: { progress: { gt: 70 } },
    include: { projects: true },
  });

  return skills
    .filter((s) => s.projects.length === 0)
    .map((skill) => ({
      id: crypto.randomUUID(),
      title: `Build a project with ${skill.name}`,
      explanation: `You're ${skill.progress}% proficient in "${skill.name}" but haven't linked any projects. Building something solidifies learning.`,
      priority: "medium" as const,
      category: "projects",
      actionType: "create_project",
      entityId: skill.id,
      entityType: "skill",
    }));
}

async function checkInactivity(): Promise<Recommendation[]> {
  const logCount = await db.activityLog.count();
  if (logCount === 0) return [];

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentActivity = await db.activityLog.findFirst({
    where: { date: { gte: sevenDaysAgo } },
    orderBy: { date: "desc" },
  });

  if (recentActivity) return [];

  const nextSkill = await db.skill.findFirst({
    where: { status: "in_progress" },
    orderBy: { progress: "desc" },
  });

  const nextCourse = await db.course.findFirst({
    where: { status: "in_progress" },
    orderBy: { progress: "desc" },
  });

  const suggestion = nextCourse
    ? `Continue "${nextCourse.title}" (${nextCourse.progress}% done)`
    : nextSkill
      ? `Practice "${nextSkill.name}" (${nextSkill.progress}% proficient)`
      : "Pick a skill or course to start working on";

  return [
    {
      id: crypto.randomUUID(),
      title: "No recent activity detected",
      explanation: `It's been over 7 days since your last logged activity. Quick next step: ${suggestion}.`,
      priority: "high",
      category: "general",
      actionType: "log_activity",
    },
  ];
}

/** AWS certification path and DevOps roadmap sequencing (uses live DB progress only). */
async function checkAwsLearningPath(): Promise<Recommendation[]> {
  const recommendations: Recommendation[] = [];
  const skills = await db.skill.findMany({
    select: { id: true, name: true, progress: true, status: true },
  });
  const byName = (n: string) => skills.find((s) => s.name === n);
  const prog = (n: string) => byName(n)?.progress ?? 0;

  const shellBasics = await db.course.findFirst({
    where: { title: "Shell Basics" },
    select: { id: true },
  });
  const dockerCourse = await db.course.findFirst({
    where: { title: "Docker Fundamentals" },
    select: { id: true },
  });
  const gitCourse = await db.course.findFirst({
    where: { title: "Git Mastery" },
    select: { id: true },
  });
  const cicdCourse = await db.course.findFirst({
    where: { title: "CI/CD Pipelines" },
    select: { id: true },
  });
  const netCourse = await db.course.findFirst({
    where: { title: "Networking Basics" },
    select: { id: true },
  });
  const vpcCourse = await db.course.findFirst({
    where: { title: "AWS CloudOps" },
    select: { id: true },
  });

  const primaryAws = await db.certification.findFirst({
    where: { pathGroup: "aws", isPrimaryTarget: true },
    select: { id: true, name: true, readiness: true },
  });

  const devopsAws = await db.certification.findFirst({
    where: { name: "AWS DevOps Engineer – Professional" },
    select: { id: true, readiness: true },
  });

  const kcna = await db.certification.findFirst({
    where: { name: "KCNA" },
    select: { id: true },
  });

  if (prog("EC2 & compute operations") < 40 && primaryAws) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Learn EC2 before deep CloudOps prep",
      explanation:
        "EC2 is core to AWS CloudOps Engineer – Associate. Raise EC2 skill progress before leaning hard into operations scenarios.",
      priority: "high",
      category: "aws_path",
      actionType: "update_skill",
      entityId: byName("EC2 & compute operations")?.id,
      entityType: "skill",
    });
  }

  if (prog("Docker & containers") < 35 && kcna) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Complete Docker fundamentals before KCNA / ECS-style workflows",
      explanation:
        "Containers underpin Kubernetes and ECS-style operations. Solid Docker progress makes the next layer much easier.",
      priority: "high",
      category: "aws_path",
      actionType: "update_course",
      entityId: dockerCourse?.id,
      entityType: "course",
    });
  }

  if (prog("Networking fundamentals") < 35 && prog("VPC & connectivity") < 50) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Improve networking before a VPC deep dive",
      explanation:
        "TCP/IP and DNS fundamentals de-risk VPC, routing, and load-balancer work for CloudOps and CKA paths.",
      priority: "medium",
      category: "aws_path",
      actionType: "update_course",
      entityId: netCourse?.id,
      entityType: "course",
    });
  }

  if (prog("Git version control") < 40 && prog("CI/CD pipelines") < 50) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Finish Git foundations before CI/CD pipeline study",
      explanation:
        "Pipelines assume confident branching and collaboration patterns. Strengthen Git first, then CI/CD.",
      priority: "medium",
      category: "aws_path",
      actionType: "update_course",
      entityId: gitCourse?.id,
      entityType: "course",
    });
  }

  if (prog("CloudWatch & monitoring") < 40 && devopsAws && (devopsAws.readiness ?? 0) < 60) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Build a small monitoring project before DevOps Professional prep",
      explanation:
        "The DevOps Professional track expects strong observability. A focused metrics/logs/alarms lab sharpens CloudWatch and operations skills.",
      priority: "medium",
      category: "aws_path",
      actionType: "create_project",
      entityId: devopsAws.id,
      entityType: "certification",
    });
  }

  if (
    prog("Shell & Bash fundamentals") < 20 &&
    primaryAws &&
    shellBasics
  ) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Start Shell Basics on the roadmap",
      explanation:
        "Shell and Bash are daily ops languages; they also unlock AWS CLI workflows toward CloudOps Engineer – Associate.",
      priority: "medium",
      category: "aws_path",
      actionType: "update_course",
      entityId: shellBasics.id,
      entityType: "course",
    });
  }

  if (prog("AWS CLI proficiency") < 30 && primaryAws && vpcCourse) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Practice AWS CLI alongside CloudOps study",
      explanation:
        "CloudOps scenarios assume CLI fluency for repeatable operations beyond the console.",
      priority: "low",
      category: "aws_path",
      actionType: "update_course",
      entityId: vpcCourse.id,
      entityType: "course",
    });
  }

  if (prog("CI/CD pipelines") < 30 && devopsAws && cicdCourse) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Allocate time to CI/CD Pipelines before DevOps Professional depth",
      explanation:
        "The AWS DevOps Engineer – Professional path expects mature pipeline thinking (rollback, promotion, automation).",
      priority: "medium",
      category: "aws_path",
      actionType: "update_course",
      entityId: cicdCourse.id,
      entityType: "course",
    });
  }

  return recommendations;
}

async function checkKubernetesLearningPath(): Promise<Recommendation[]> {
  const recommendations: Recommendation[] = [];
  const skills = await db.skill.findMany({
    select: { id: true, name: true, progress: true },
  });
  const prog = (name: string) => skills.find((s) => s.name === name)?.progress ?? 0;
  const idOf = (name: string) => skills.find((s) => s.name === name)?.id;

  const dockerCourse = await db.course.findFirst({
    where: { title: "Docker Fundamentals" },
    select: { id: true },
  });
  const netCourse = await db.course.findFirst({
    where: { title: "Networking Basics" },
    select: { id: true },
  });
  const k8sBasicsCourse = await db.course.findFirst({
    where: { title: "Kubernetes Basics" },
    select: { id: true },
  });

  const kcna = await db.certification.findFirst({
    where: { name: "KCNA" },
    select: { id: true },
  });

  if (kcna && prog("Containers") < 10 && prog("Kubernetes basics") < 10) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Learn containers before Kubernetes",
      explanation:
        "Containers are the runtime foundation for pods and workloads. Raise container comfort before diving deep into KCNA topics.",
      priority: "high",
      category: "kubernetes_path",
      actionType: "update_course",
      entityId: dockerCourse?.id,
      entityType: "course",
    });
  }

  if (kcna && prog("Docker & containers") < 25 && prog("Containers") < 25) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Finish Docker Fundamentals before KCNA",
      explanation:
        "Docker Fundamentals reinforces images and registries that KCNA-style questions assume.",
      priority: "medium",
      category: "kubernetes_path",
      actionType: "update_course",
      entityId: dockerCourse?.id,
      entityType: "course",
    });
  }

  const cka = await db.certification.findFirst({
    where: { name: "CKA" },
    select: { id: true },
  });

  if (cka && prog("Kubernetes networking") < 30) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Improve networking before CKA",
      explanation:
        "Services, DNS in-cluster, and network policies show up often on CKA. Strengthen Kubernetes networking after core workload objects.",
      priority: "medium",
      category: "kubernetes_path",
      actionType: "update_skill",
      entityId: idOf("Kubernetes networking"),
      entityType: "skill",
    });
  }

  if (kcna && k8sBasicsCourse && prog("Deployments") < 20) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Complete a simple cluster deployment lab",
      explanation:
        "A small kind/minikube deployment ties together Deployments, Services, and Pods — high leverage before exam scenarios.",
      priority: "medium",
      category: "kubernetes_path",
      actionType: "update_course",
      entityId: k8sBasicsCourse.id,
      entityType: "course",
    });
  }

  if (netCourse && prog("Networking fundamentals") < 30 && prog("Kubernetes networking") < 30) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Strengthen TCP/DNS fundamentals alongside Kubernetes networking",
      explanation:
        "General networking fluency de-risks service discovery and ingress troubleshooting on the CKA path.",
      priority: "low",
      category: "kubernetes_path",
      actionType: "update_course",
      entityId: netCourse.id,
      entityType: "course",
    });
  }

  return recommendations;
}

async function checkTerraformLearningPath(): Promise<Recommendation[]> {
  const recommendations: Recommendation[] = [];
  const skills = await db.skill.findMany({
    select: { id: true, name: true, progress: true },
  });
  const prog = (name: string) => skills.find((s) => s.name === name)?.progress ?? 0;
  const idOf = (name: string) => skills.find((s) => s.name === name)?.id;

  const tfCourse = await db.course.findFirst({
    where: { title: "Terraform Basics" },
    select: { id: true },
  });

  const tfCert = await db.certification.findFirst({
    where: { pathGroup: "iac" },
    select: { id: true },
  });

  if (tfCert && prog("Terraform CLI") < 20) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Learn Terraform CLI basics",
      explanation:
        "init, validate, fmt, and workspace basics unlock every other Terraform workflow safely.",
      priority: "high",
      category: "terraform_path",
      actionType: "update_skill",
      entityId: idOf("Terraform CLI"),
      entityType: "skill",
    });
  }

  if (tfCert && prog("Terraform providers") < 25 && prog("Terraform modules") > 15) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Complete provider setup before modules",
      explanation:
        "Provider configuration and versioning should feel boring-stable before composing larger module trees.",
      priority: "medium",
      category: "terraform_path",
      actionType: "update_skill",
      entityId: idOf("Terraform providers"),
      entityType: "skill",
    });
  }

  if (tfCert && prog("Terraform state management") < 30) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Practice state management before larger infra projects",
      explanation:
        "Understanding state location, locking, and drift is cheaper on small stacks than in production-sized configs.",
      priority: "medium",
      category: "terraform_path",
      actionType: "update_skill",
      entityId: idOf("Terraform state management"),
      entityType: "skill",
    });
  }

  if (tfCourse && prog("Terraform plan and apply workflow") < 25) {
    recommendations.push({
      id: crypto.randomUUID(),
      title: "Rehearse plan → apply on a tiny stack",
      explanation:
        "A tight loop on a single resource builds the review habit before multi-resource changes.",
      priority: "low",
      category: "terraform_path",
      actionType: "update_course",
      entityId: tfCourse.id,
      entityType: "course",
    });
  }

  return recommendations;
}

async function checkUnlinkedGitHubRepos(): Promise<Recommendation[]> {
  const repos = await db.gitHubRepo.findMany({
    include: { profile: true },
  });

  if (repos.length === 0) return [];

  const projects = await db.project.findMany({
    select: { githubUrl: true, githubRepoUrl: true },
  });

  const linkedUrls = new Set(
    projects.flatMap((p) => [p.githubUrl, p.githubRepoUrl].filter(Boolean) as string[])
  );

  const unlinked = repos.filter((r) => !linkedUrls.has(r.url));

  if (unlinked.length === 0) return [];

  return [
    {
      id: crypto.randomUUID(),
      title: `Link ${unlinked.length} GitHub repo${unlinked.length > 1 ? "s" : ""} to projects`,
      explanation: `You have ${unlinked.length} GitHub repo${unlinked.length > 1 ? "s" : ""} not linked to any project (e.g., "${unlinked[0].name}"). Linking them helps track your portfolio.`,
      priority: "low",
      category: "projects",
      actionType: "link_repo",
    },
  ];
}

export async function generateRecommendations(): Promise<Recommendation[]> {
  const results = await Promise.all([
    checkPrerequisites(),
    checkNearlyCompleteCourses(),
    checkUrgentCertifications(),
    checkSkillsWithoutProjects(),
    checkInactivity(),
    checkUnlinkedGitHubRepos(),
    checkAwsLearningPath(),
    checkKubernetesLearningPath(),
    checkTerraformLearningPath(),
  ]);

  const all = results.flat();
  all.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  if (all.length === 0) {
    const skillCount = await db.skill.count();
    if (skillCount > 0) {
      return [
        {
          id: crypto.randomUUID(),
          title: "Start your DevOps journey",
          explanation:
            "Your roadmap is loaded with skills, courses, and projects — all at 0%. Pick a starting point (Shell Basics or Git Mastery) and mark it in progress when you begin.",
          priority: "low",
          category: "general",
          actionType: "navigate_skills",
        },
      ];
    }
  }

  return all;
}
