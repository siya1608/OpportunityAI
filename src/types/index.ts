export type TargetRole =
  | "GenAI Engineer"
  | "AI Engineer"
  | "Data Scientist"
  | "Data Analyst"
  | "Machine Learning Engineer";

export type InternshipDomain =
  | "AI / GenAI"
  | "Data Science"
  | "Data Analytics"
  | "Software Engineering"
  | "Cloud Computing"
  | "Cybersecurity";

export interface StudentProfile {
  id: string;
  email: string;
  fullName: string;
  college: string;
  degree: string;
  graduationYear: string;
  targetRole: TargetRole | string;
  experienceLevel: string;
  locationPref: string;
  bio: string;
  skills: string[];
  careerInterests?: string;
  updatedAt: string;
  createdAt?: string;
}

export interface ProjectFeedback {
  projectTitle: string;
  rating: "Strong" | "Good" | "Needs Depth";
  feedback: string;
}

export interface ResumeRecommendation {
  title: string;
  priority: "High" | "Medium" | "Low";
  action: string;
}

export interface ResumeAnalysis {
  id: string;
  userId: string;
  fileName: string;
  atsScore: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  technicalSkills: string[];
  missingKeywords: string[];
  projectFeedback: ProjectFeedback[];
  recommendations: ResumeRecommendation[];
  isDemo: boolean;
  createdAt: string;
}

export interface SkillGapItem {
  skill: string;
  priority: "High" | "Medium" | "Low";
  reason: string;
}

export interface RoadmapResource {
  title: string;
  type: "Course" | "Docs" | "Video" | "Project";
  url: string;
}

export interface RoadmapTask {
  id: string;
  title: string;
  type: "Learn" | "Build" | "Practice";
}

export interface RoadmapWeek {
  weekNumber: number;
  title: string;
  weeklyGoal: string;
  topics: string[];
  practicalAssignment: string;
  resources: RoadmapResource[];
  tasks: RoadmapTask[];
}

export interface CareerRoadmap {
  id: string;
  userId: string;
  targetRole: string;
  durationDays: 30 | 60 | 90;
  currentSkills: string[];
  missingSkills: SkillGapItem[];
  improveSkills: SkillGapItem[];
  weeks: RoadmapWeek[];
  completedTasks: string[];
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InternshipListing {
  id: string;
  role: string;
  company: string;
  isSample: true;
  domain: InternshipDomain;
  compensation: "Paid" | "Unpaid";
  stipendLabel: string;
  workMode: "Online" | "Offline" | "Hybrid";
  location: string;
  duration: string;
  requiredSkills: string[];
  eligibility: string;
  applicationUrl: string;
  deadline: string | null;
  summary: string;
}

export interface MatchedInternship extends InternshipListing {
  matchPercentage: number;
  matchedSkills: string[];
  missingSkills: string[];
  matchReasons: string[];
  isSaved?: boolean;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface SystemStatus {
  geminiConfigured: boolean;
  supabaseConfigured: boolean;
  mode: "live" | "hybrid" | "demo";
}

