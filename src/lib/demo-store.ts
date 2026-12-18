import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import type {
  CareerRoadmap,
  ChatSession,
  ResumeAnalysis,
  StudentProfile,
} from "@/types";

interface DemoUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  profile: StudentProfile;
}

interface DemoDatabase {
  users: Record<string, DemoUserRecord>;
  resumes: Record<string, ResumeAnalysis[]>;
  roadmaps: Record<string, CareerRoadmap[]>;
  chats: Record<string, ChatSession[]>;
  savedInternships: Record<string, string[]>;
}

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "demo-db.json");
const SESSION_COOKIE = "opportunityai_demo_session";

let memoryFallbackDb: DemoDatabase | null = null;

function getSecret(): string {
  return process.env.DEMO_SESSION_SECRET || "opportunityai-local-demo-secret-key";
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(`${password}:${getSecret()}`).digest("hex");
}

function createDefaultDemoDatabase(): DemoDatabase {
  const demoId = "demo-student-001";
  const now = new Date().toISOString();

  const demoProfile: StudentProfile = {
    id: demoId,
    email: "demo@opportunityai.dev",
    fullName: "Aarav Mehta",
    college: "National Institute of Technology",
    degree: "B.Tech in Computer Science & AI",
    graduationYear: "2027",
    targetRole: "GenAI Engineer",
    experienceLevel: "Intermediate (2 Projects)",
    locationPref: "Remote / Hybrid",
    bio: "CS undergrad building applied LLM tools, retrieval pipelines, and full-stack TypeScript web apps.",
    skills: ["Python", "TypeScript", "React", "Next.js", "SQL", "Prompt Engineering", "Git"],
    careerInterests: "GenAI Agents, RAG Evaluation, Full-Stack AI Products",
    updatedAt: now,
  };

  return {
    users: {
      [demoId]: {
        id: demoId,
        email: "demo@opportunityai.dev",
        passwordHash: hashPassword("demo1234"),
        profile: demoProfile,
      },
    },
    resumes: {
      [demoId]: [
        {
          id: "demo-resume-001",
          userId: demoId,
          fileName: "Aarav_Mehta_AI_Resume_Sample.pdf",
          atsScore: 76,
          summary:
            "Strong foundational full-stack and Python background with promising AI coursework. Adding measurable outcomes, RAG/evaluation metrics, and deployed live links will push this resume into the top 10% for GenAI internships.",
          strengths: [
            "Clear project ownership with modern TypeScript, React, and Python stack",
            "Concise single-page technical hierarchy easy for ATS parsers to scan",
            "Relevant coursework in Machine Learning, DBMS, and Data Structures",
          ],
          weaknesses: [
            "Project bullet points focus on tasks rather than quantified impact or latency/accuracy gains",
            "Missing explicit vector database, LLM evaluation, and cloud deployment keywords",
          ],
          technicalSkills: ["Python", "TypeScript", "React", "Next.js", "SQL", "Git", "Prompt Engineering"],
          missingKeywords: ["RAG", "Vector Databases", "Gemini API", "Docker", "Model Evaluation"],
          projectFeedback: [
            {
              projectTitle: "Campus Notes Q&A Assistant",
              rating: "Good",
              feedback:
                "Solid concept. Add chunking strategy details, retrieval precision metrics, and number of active student testers.",
            },
            {
              projectTitle: "Portfolio & Task Tracker",
              rating: "Needs Depth",
              feedback:
                "Replace generic CRUD phrasing with architecture details (auth, caching, API response times).",
            },
          ],
          recommendations: [
            {
              title: "Quantify Project Impact",
              priority: "High",
              action: "Rewrite at least 4 bullets using the Action + Tech + Metric formula (e.g., 'Reduced search latency by 42%').",
            },
            {
              title: "Add Production AI Tooling",
              priority: "High",
              action: "Build and list one end-to-end RAG or agent project using structured JSON outputs and evaluation tests.",
            },
            {
              title: "Include Live Demo & GitHub Links",
              priority: "Medium",
              action: "Place clickable repository and deployed preview links directly next to each project header.",
            },
          ],
          isDemo: true,
          createdAt: now,
        },
      ],
    },
    roadmaps: {},
    chats: {},
    savedInternships: {
      [demoId]: ["sample-genai-01", "sample-genai-02"],
    },
  };
}

function readDb(): DemoDatabase {
  if (memoryFallbackDb) return memoryFallbackDb;
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = createDefaultDemoDatabase();
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw) as DemoDatabase;
  } catch {
    if (!memoryFallbackDb) {
      memoryFallbackDb = createDefaultDemoDatabase();
    }
    return memoryFallbackDb;
  }
}

function writeDb(db: DemoDatabase): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
    memoryFallbackDb = null;
  } catch {
    memoryFallbackDb = db;
  }
}

function signToken(userId: string): string {
  const sig = crypto.createHmac("sha256", getSecret()).update(userId).digest("hex");
  return `${userId}.${sig}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token || !token.includes(".")) return null;
  const [userId, sig] = token.split(".");
  if (!userId || !sig) return null;
  const expected = crypto.createHmac("sha256", getSecret()).update(userId).digest("hex");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return userId;
}

export async function getDemoSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  return verifyToken(raw);
}

export async function setDemoSessionCookie(userId: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearDemoSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export function demoSignIn(email: string, password: string): { user?: StudentProfile; error?: string } {
  const db = readDb();
  const normalizedEmail = email.trim().toLowerCase();
  const record = Object.values(db.users).find(
    (u) => u.email.toLowerCase() === normalizedEmail
  );
  if (!record) {
    return { error: "No account found with that email in Demo Mode." };
  }
  if (record.passwordHash !== hashPassword(password)) {
    return { error: "Incorrect password." };
  }
  return { user: record.profile };
}

export function demoSignUp(
  email: string,
  password: string,
  fullName: string
): { user?: StudentProfile; error?: string } {
  const db = readDb();
  const normalizedEmail = email.trim().toLowerCase();
  const exists = Object.values(db.users).some(
    (u) => u.email.toLowerCase() === normalizedEmail
  );
  if (exists) {
    return { error: "An account with this email already exists." };
  }

  const id = `demo-${crypto.randomUUID()}`;
  const now = new Date().toISOString();
  const profile: StudentProfile = {
    id,
    email: normalizedEmail,
    fullName: fullName.trim() || normalizedEmail.split("@")[0],
    college: "",
    degree: "",
    graduationYear: "2027",
    targetRole: "GenAI Engineer",
    experienceLevel: "Student / Beginner",
    locationPref: "Remote / Hybrid",
    bio: "",
    skills: ["Python", "Git"],
    careerInterests: "",
    updatedAt: now,
  };

  db.users[id] = {
    id,
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    profile,
  };
  writeDb(db);
  return { user: profile };
}

export function demoGetProfile(userId: string): StudentProfile | null {
  const db = readDb();
  return db.users[userId]?.profile ?? null;
}

export function demoUpdateProfile(
  userId: string,
  updates: Partial<StudentProfile>
): StudentProfile | null {
  const db = readDb();
  const record = db.users[userId];
  if (!record) return null;

  const updated: StudentProfile = {
    ...record.profile,
    ...updates,
    id: userId,
    email: record.profile.email,
    updatedAt: new Date().toISOString(),
  };
  record.profile = updated;
  writeDb(db);
  return updated;
}

export function demoListResumes(userId: string): ResumeAnalysis[] {
  const db = readDb();
  return [...(db.resumes[userId] || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function demoSaveResume(userId: string, analysis: ResumeAnalysis): ResumeAnalysis {
  const db = readDb();
  const existing = db.resumes[userId] || [];
  db.resumes[userId] = [analysis, ...existing].slice(0, 12);
  writeDb(db);
  return analysis;
}

export function demoDeleteResume(userId: string, resumeId: string): void {
  const db = readDb();
  const existing = db.resumes[userId] || [];
  db.resumes[userId] = existing.filter((r) => r.id !== resumeId);
  writeDb(db);
}

export function demoListRoadmaps(userId: string): CareerRoadmap[] {
  const db = readDb();
  return [...(db.roadmaps[userId] || [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function demoSaveRoadmap(userId: string, roadmap: CareerRoadmap): CareerRoadmap {
  const db = readDb();
  const existing = db.roadmaps[userId] || [];
  const filtered = existing.filter((r) => r.id !== roadmap.id);
  db.roadmaps[userId] = [roadmap, ...filtered].slice(0, 10);
  writeDb(db);
  return roadmap;
}

export function demoDeleteRoadmap(userId: string, roadmapId: string): void {
  const db = readDb();
  const existing = db.roadmaps[userId] || [];
  db.roadmaps[userId] = existing.filter((r) => r.id !== roadmapId);
  writeDb(db);
}

export function demoToggleRoadmapTask(
  userId: string,
  roadmapId: string,
  taskId: string
): CareerRoadmap | null {
  const db = readDb();
  const list = db.roadmaps[userId] || [];
  const idx = list.findIndex((r) => r.id === roadmapId);
  if (idx === -1) return null;

  const target = list[idx];
  const exists = target.completedTasks.includes(taskId);
  const completedTasks = exists
    ? target.completedTasks.filter((t) => t !== taskId)
    : [...target.completedTasks, taskId];

  const updated: CareerRoadmap = {
    ...target,
    completedTasks,
    updatedAt: new Date().toISOString(),
  };
  list[idx] = updated;
  db.roadmaps[userId] = list;
  writeDb(db);
  return updated;
}

export function demoListChats(userId: string): ChatSession[] {
  const db = readDb();
  return [...(db.chats[userId] || [])].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function demoSaveChatSession(userId: string, session: ChatSession): ChatSession {
  const db = readDb();
  const list = db.chats[userId] || [];
  const filtered = list.filter((s) => s.id !== session.id);
  db.chats[userId] = [session, ...filtered].slice(0, 20);
  writeDb(db);
  return session;
}

export function demoDeleteChatSession(userId: string, sessionId: string): void {
  const db = readDb();
  const list = db.chats[userId] || [];
  db.chats[userId] = list.filter((s) => s.id !== sessionId);
  writeDb(db);
}

export function demoGetSavedInternships(userId: string): string[] {
  const db = readDb();
  return db.savedInternships[userId] || [];
}

export function demoToggleSavedInternship(userId: string, internshipId: string): string[] {
  const db = readDb();
  const current = db.savedInternships[userId] || [];
  const next = current.includes(internshipId)
    ? current.filter((id) => id !== internshipId)
    : [...current, internshipId];
  db.savedInternships[userId] = next;
  writeDb(db);
  return next;
}

