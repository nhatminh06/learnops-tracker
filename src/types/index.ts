export type SkillStatus = "not_started" | "in_progress" | "completed";
export type Priority = "low" | "medium" | "high" | "critical";
export type Difficulty = "beginner" | "intermediate" | "advanced" | "expert";
export type CourseStatus = "not_started" | "in_progress" | "completed" | "dropped";
export type CertStatus = "planned" | "studying" | "scheduled" | "passed" | "failed" | "expired";
export type ProjectStatus = "planned" | "in_progress" | "completed" | "on_hold";
export type ProjectType = "lab" | "mini_project" | "full_project";
export type ActivityType = "study" | "project" | "cert_prep" | "github" | "course" | "skill_update";

export interface Recommendation {
  id: string;
  title: string;
  explanation: string;
  priority: Priority;
  category: string;
  actionType?: string;
  entityId?: string;
  entityType?: string;
}

export interface ProgressScores {
  overall: number;
  skills: number;
  courses: number;
  projects: number;
  certifications: number;
  byCategory: Record<string, number>;
}

export interface WeeklyActivity {
  day: string;
  count: number;
  hours: number;
}

export interface ImportData {
  skills?: ImportSkill[];
  courses?: ImportCourse[];
  certifications?: ImportCertification[];
  projects?: ImportProject[];
  settings?: ImportSettings;
}

export interface ImportSkill {
  name: string;
  category: string;
  description?: string;
  progress?: number;
  confidence?: number;
  status?: string;
  priority?: string;
  notes?: string;
  targetDate?: string;
}

export interface ImportCourse {
  title: string;
  provider?: string;
  url?: string;
  category?: string;
  difficulty?: string;
  status?: string;
  progress?: number;
  startDate?: string;
  targetDate?: string;
  completionDate?: string;
  estimatedHours?: number;
  tags?: string;
  notes?: string;
  certificateUrl?: string;
  skills?: string[];
}

export interface ImportCertification {
  name: string;
  provider?: string;
  level?: string;
  targetDate?: string;
  examDate?: string;
  status?: string;
  readiness?: number;
  cost?: number;
  notes?: string;
  skills?: string[];
}

export interface ImportProject {
  title: string;
  type?: string;
  description?: string;
  status?: string;
  startDate?: string;
  completionDate?: string;
  githubUrl?: string;
  liveUrl?: string;
  technologies?: string;
  lessonsLearned?: string;
  notes?: string;
  completeness?: number;
  skills?: string[];
}

export type GitHubMatchConfidence = "low" | "medium" | "high";

export interface GitHubRepoSuggestion {
  projectId: string;
  repoId: string;
  repoName: string;
  fullName: string;
  repoUrl: string;
  lastPushed: string | null;
  score: number;
  confidence: GitHubMatchConfidence;
}

export interface ImportSettings {
  displayName?: string;
  githubUsername?: string;
  preferredFocus?: string;
  targetCertPath?: string;
  weeklyGoalHours?: number;
}

export interface DashboardStats {
  totalSkills: number;
  activeSkills: number;
  completedSkills: number;
  totalCourses: number;
  activeCourses: number;
  completedCourses: number;
  totalCerts: number;
  activeCerts: number;
  passedCerts: number;
  totalProjects: number;
  completedProjects: number;
  activeProjects: number;
  overallProgress: number;
}
