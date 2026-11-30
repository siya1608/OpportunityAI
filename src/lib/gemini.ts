import { GoogleGenAI, Type } from "@google/genai";
import { COMMON_STUDENT_SKILLS, getRoleDefinition } from "@/lib/career-roles";
import { isGeminiConfigured } from "@/lib/env";
import type {
  CareerRoadmap,
  ChatMessage,
  ResumeAnalysis,
  SkillGapItem,
  StudentProfile,
} from "@/types";

const GEMINI_MODEL = "gemini-2.5-flash";

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return new GoogleGenAI({ apiKey });
}

export async function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  try {
    const { extractText } = await import("unpdf");
    const uint8 = new Uint8Array(buffer);
    const result = await extractText(uint8, { mergePages: true });
    if (typeof result.text === "string") {
      return result.text.trim();
    }
    if (Array.isArray(result.text)) {
      return (result.text as string[]).join("\n").trim();
    }
    return "";
  } catch {
    return "";
  }
}

export async function analyzeResumeWithGemini(params: {
  pdfBuffer: Buffer;
  extractedText: string;
  fileName: string;
  targetRole: string;
}): Promise<Omit<ResumeAnalysis, "id" | "userId" | "createdAt">> {
  const { pdfBuffer, extractedText, fileName, targetRole } = params;

  if (!isGeminiConfigured()) {
    return buildDemoResumeAnalysis(extractedText, fileName, targetRole);
  }

  const ai = getClient();
  const roleDef = getRoleDefinition(targetRole);
  const base64Pdf = pdfBuffer.toString("base64");

  const prompt = `You are a senior technical recruiter and ATS optimization architect reviewing a student's resume for the target role: "${targetRole}".
Expected core skills for ${targetRole}: ${roleDef.coreSkills.join(", ")}.
Expected advanced/tooling skills: ${[...roleDef.advancedSkills, ...roleDef.tools].join(", ")}.

Analyze the attached PDF resume thoroughly and return a structured JSON evaluation.
Be specific, constructive, honest, and grounded strictly in the resume content.
- atsScore: realistic integer 0-100 based on formatting clarity, quantifiable metrics, keyword alignment with ${targetRole}, and project depth.
- summary: concise 2-3 sentence executive assessment.
- strengths: 3-5 concrete strengths found in this resume.
- weaknesses: 2-4 concrete gaps or weak points.
- technicalSkills: exact technical skills detected in the resume.
- missingKeywords: 4-8 high-value keywords/skills expected for ${targetRole} that are missing or underrepresented.
- projectFeedback: evaluate up to 4 projects listed in the resume (rating: "Strong" | "Good" | "Needs Depth"). If no projects exist, return one item noting missing project section.
- recommendations: 3-5 prioritized, actionable improvements (priority: "High" | "Medium" | "Low").`;

  const contents: Array<Record<string, unknown>> = [
    {
      inlineData: {
        mimeType: "application/pdf",
        data: base64Pdf,
      },
    },
    { text: prompt },
  ];

  if (extractedText.length > 40) {
    contents.push({
      text: `Supplemental extracted text for verification:\n${extractedText.slice(0, 12000)}`,
    });
  }

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          atsScore: { type: Type.INTEGER },
          summary: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          technicalSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          projectFeedback: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                projectTitle: { type: Type.STRING },
                rating: { type: Type.STRING },
                feedback: { type: Type.STRING },
              },
              required: ["projectTitle", "rating", "feedback"],
            },
          },
          recommendations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                priority: { type: Type.STRING },
                action: { type: Type.STRING },
              },
              required: ["title", "priority", "action"],
            },
          },
        },
        required: [
          "atsScore",
          "summary",
          "strengths",
          "weaknesses",
          "technicalSkills",
          "missingKeywords",
          "projectFeedback",
          "recommendations",
        ],
      },
    },
  });

  const text = response.text || "{}";
  const parsed = JSON.parse(text) as Partial<ResumeAnalysis>;

  return {
    fileName,
    atsScore: Math.max(0, Math.min(100, Number(parsed.atsScore) || 70)),
    summary: parsed.summary || "Resume analyzed successfully.",
    strengths: parsed.strengths || [],
    weaknesses: parsed.weaknesses || [],
    technicalSkills: parsed.technicalSkills || [],
    missingKeywords: parsed.missingKeywords || [],
    projectFeedback: (parsed.projectFeedback || []).map((pf) => ({
      projectTitle: pf.projectTitle || "Project",
      rating:
        pf.rating === "Strong" || pf.rating === "Good" || pf.rating === "Needs Depth"
          ? pf.rating
          : "Good",
      feedback: pf.feedback || "",
    })),
    recommendations: (parsed.recommendations || []).map((rec) => ({
      title: rec.title || "Recommendation",
      priority:
        rec.priority === "High" || rec.priority === "Medium" || rec.priority === "Low"
          ? rec.priority
          : "Medium",
      action: rec.action || "",
    })),
    isDemo: false,
  };
}

function buildDemoResumeAnalysis(
  extractedText: string,
  fileName: string,
  targetRole: string
): Omit<ResumeAnalysis, "id" | "userId" | "createdAt"> {
  const lower = extractedText.toLowerCase();
  const roleDef = getRoleDefinition(targetRole);
  const allBenchmarkSkills = Array.from(
    new Set([...COMMON_STUDENT_SKILLS, ...roleDef.coreSkills, ...roleDef.tools])
  );

  const detectedSkills = allBenchmarkSkills.filter((skill) =>
    lower.includes(skill.toLowerCase())
  );

  const expectedForRole = [...roleDef.coreSkills, ...roleDef.advancedSkills];
  const missingKeywords = expectedForRole
    .filter((skill) => !lower.includes(skill.toLowerCase()))
    .slice(0, 6);

  const hasMetrics = /\d+%|\d+x|\$\d+|\d+\s*(ms|users|requests|accuracy|records)/i.test(
    extractedText
  );
  const hasGithub = /github\.com|gitlab\.com|portfolio/i.test(extractedText);
  const hasProjects = /project/i.test(extractedText);

  let score = 52;
  score += Math.min(24, detectedSkills.length * 4);
  if (hasMetrics) score += 10;
  if (hasGithub) score += 6;
  if (hasProjects) score += 6;
  score = Math.max(42, Math.min(94, score));

  return {
    fileName,
    atsScore: score,
    summary: `[Demo Mode Heuristic Analysis] Inspected "${fileName}" against ${targetRole} benchmarks. ${
      detectedSkills.length > 0
        ? `Detected ${detectedSkills.length} relevant technical skills (${detectedSkills.slice(0, 5).join(", ")}).`
        : "Few standard technical keywords were parsed from the PDF text layer."
    } Configure GEMINI_API_KEY in .env.local for deep multimodal Gemini AI evaluation.`,
    strengths: [
      detectedSkills.length > 0
        ? `Includes recognizable technical stack: ${detectedSkills.slice(0, 6).join(", ")}`
        : "Clean PDF structure ready for section-by-section enhancement",
      hasProjects
        ? "Contains dedicated project experience that demonstrates applied building"
        : "Concise document length suitable for student internship screening",
      hasGithub
        ? "Includes external technical/portfolio links for recruiter verification"
        : "Foundational academic structure present",
    ],
    weaknesses: [
      !hasMetrics
        ? "Lacks quantified impact metrics (percentages, latency improvements, dataset sizes, or user counts)"
        : "Some technical bullets could emphasize system architecture decisions more clearly",
      missingKeywords.length > 0
        ? `Missing key ${targetRole} terms: ${missingKeywords.slice(0, 4).join(", ")}`
        : "Could strengthen role-specific architecture terminology",
    ],
    technicalSkills:
      detectedSkills.length > 0 ? detectedSkills : ["Python", "Problem Solving"],
    missingKeywords:
      missingKeywords.length > 0 ? missingKeywords : roleDef.advancedSkills.slice(0, 4),
    projectFeedback: [
      {
        projectTitle: hasProjects ? "Detected Resume Projects" : "Missing Explicit Project Section",
        rating: hasMetrics && hasProjects ? "Good" : "Needs Depth",
        feedback: hasProjects
          ? "Highlight problem statement, model/system architecture, evaluation metric, and deployed link for each project."
          : "Add 2–3 substantial technical projects with GitHub links and measurable results.",
      },
    ],
    recommendations: [
      {
        title: "Add Quantified Engineering Outcomes",
        priority: "High",
        action:
          "Ensure every project bullet includes a measurable metric (e.g., accuracy, latency, test coverage, or dataset scale).",
      },
      {
        title: `Target ${targetRole} Keywords`,
        priority: "High",
        action: `Incorporate hands-on work with ${missingKeywords.slice(0, 3).join(", ") || roleDef.coreSkills.slice(0, 3).join(", ")}.`,
      },
      {
        title: "Enable Live Gemini Multimodal Critique",
        priority: "Medium",
        action:
          "Add your free-tier GEMINI_API_KEY to .env.local to unlock line-by-line AI project critique.",
      },
    ],
    isDemo: true,
  };
}

export async function generateRoadmapWithGemini(params: {
  targetRole: string;
  durationDays: 30 | 60 | 90;
  currentSkills: string[];
}): Promise<Omit<CareerRoadmap, "id" | "userId" | "createdAt" | "updatedAt">> {
  const { targetRole, durationDays, currentSkills } = params;
  const roleDef = getRoleDefinition(targetRole);

  if (!isGeminiConfigured()) {
    return buildDemoRoadmap(targetRole, durationDays, currentSkills);
  }

  const ai = getClient();
  const weekCount = durationDays === 30 ? 4 : durationDays === 60 ? 8 : 12;

  const prompt = `You are an expert AI career architect creating a personalized ${durationDays}-day (${weekCount}-week) learning roadmap for a student targeting the role: "${targetRole}".
Student's current skills: ${currentSkills.length > 0 ? currentSkills.join(", ") : "Beginner fundamentals"}.
Role core requirements: ${roleDef.coreSkills.join(", ")}.
Role advanced requirements: ${roleDef.advancedSkills.join(", ")}.
Common tools: ${roleDef.tools.join(", ")}.

Produce a structured JSON skill-gap analysis and ${weekCount}-week roadmap:
- missingSkills: 4-7 skills the student does not currently have, with priority ("High"|"Medium"|"Low") and short reason.
- improveSkills: 2-4 skills the student has or partially knows that need deeper production mastery, with priority and reason.
- weeks: exactly ${weekCount} weeks. Each week must have:
  - weekNumber (1..${weekCount})
  - title (concise theme)
  - weeklyGoal (1 clear measurable outcome)
  - topics (3-4 focused topics)
  - practicalAssignment (concrete hands-on mini-project or lab)
  - resources (2-3 real, reputable free learning resources with valid HTTPS URLs like official docs, Kaggle, Fast.ai, HuggingFace, DeepLearning.AI, MDN, or Roadmap.sh)
  - tasks (3 concrete checklist items with unique id like "w1-t1", title, and type "Learn"|"Build"|"Practice").`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          missingSkills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                priority: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ["skill", "priority", "reason"],
            },
          },
          improveSkills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                priority: { type: Type.STRING },
                reason: { type: Type.STRING },
              },
              required: ["skill", "priority", "reason"],
            },
          },
          weeks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                weekNumber: { type: Type.INTEGER },
                title: { type: Type.STRING },
                weeklyGoal: { type: Type.STRING },
                topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                practicalAssignment: { type: Type.STRING },
                resources: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      type: { type: Type.STRING },
                      url: { type: Type.STRING },
                    },
                    required: ["title", "type", "url"],
                  },
                },
                tasks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      title: { type: Type.STRING },
                      type: { type: Type.STRING },
                    },
                    required: ["id", "title", "type"],
                  },
                },
              },
              required: [
                "weekNumber",
                "title",
                "weeklyGoal",
                "topics",
                "practicalAssignment",
                "resources",
                "tasks",
              ],
            },
          },
        },
        required: ["missingSkills", "improveSkills", "weeks"],
      },
    },
  });

  const parsed = JSON.parse(response.text || "{}") as Partial<CareerRoadmap>;

  return {
    targetRole,
    durationDays,
    currentSkills,
    missingSkills: (parsed.missingSkills || []).map(normalizeGapItem),
    improveSkills: (parsed.improveSkills || []).map(normalizeGapItem),
    weeks: (parsed.weeks || []).map((w, idx) => ({
      weekNumber: w.weekNumber || idx + 1,
      title: w.title || `Week ${idx + 1}`,
      weeklyGoal: w.weeklyGoal || "",
      topics: w.topics || [],
      practicalAssignment: w.practicalAssignment || "",
      resources: (w.resources || []).map((r) => ({
        title: r.title || "Documentation",
        type:
          r.type === "Course" || r.type === "Docs" || r.type === "Video" || r.type === "Project"
            ? r.type
            : "Docs",
        url: r.url || "https://ai.google.dev/gemini-api/docs",
      })),
      tasks: (w.tasks || []).map((t, tIdx) => ({
        id: t.id || `w${idx + 1}-t${tIdx + 1}`,
        title: t.title || "Complete study task",
        type: t.type === "Learn" || t.type === "Build" || t.type === "Practice" ? t.type : "Learn",
      })),
    })),
    completedTasks: [],
    isDemo: false,
  };
}

function normalizeGapItem(item: Partial<SkillGapItem>): SkillGapItem {
  return {
    skill: item.skill || "Skill",
    priority:
      item.priority === "High" || item.priority === "Medium" || item.priority === "Low"
        ? item.priority
        : "Medium",
    reason: item.reason || "",
  };
}

function buildDemoRoadmap(
  targetRole: string,
  durationDays: 30 | 60 | 90,
  currentSkills: string[]
): Omit<CareerRoadmap, "id" | "userId" | "createdAt" | "updatedAt"> {
  const roleDef = getRoleDefinition(targetRole);
  const lowerCurrent = currentSkills.map((s) => s.toLowerCase());

  const allNeeded = [...roleDef.coreSkills, ...roleDef.advancedSkills, ...roleDef.tools];
  const missingRaw = allNeeded.filter(
    (req) => !lowerCurrent.some((c) => c === req.toLowerCase() || c.includes(req.toLowerCase()))
  );

  const missingSkills: SkillGapItem[] = missingRaw.slice(0, 6).map((skill, idx) => ({
    skill,
    priority: idx < 3 ? "High" : idx < 5 ? "Medium" : "Low",
    reason:
      idx < 3
        ? `Core competency required across ${targetRole} internships and technical interviews.`
        : `Strengthens production readiness and differentiates your portfolio.`,
  }));

  const improveSkills: SkillGapItem[] = (currentSkills.length > 0 ? currentSkills : roleDef.coreSkills)
    .slice(0, 3)
    .map((skill, idx) => ({
      skill,
      priority: idx === 0 ? "High" : "Medium",
      reason: `Move from coursework familiarity to tested, production-grade ${skill} patterns.`,
    }));

  const weekCount = durationDays === 30 ? 4 : durationDays === 60 ? 8 : 12;
  const weeks = Array.from({ length: weekCount }, (_, idx) => {
    const weekNumber = idx + 1;
    const focusSkill =
      missingSkills[idx % Math.max(1, missingSkills.length)]?.skill ||
      roleDef.coreSkills[idx % roleDef.coreSkills.length];
    const secondarySkill =
      roleDef.tools[idx % roleDef.tools.length] || roleDef.advancedSkills[0];

    return {
      weekNumber,
      title:
        weekNumber === weekCount
          ? `Capstone & ${targetRole} Interview Sprint`
          : `${focusSkill} Foundations & Applied Build`,
      weeklyGoal: `Master ${focusSkill} fundamentals and ship a documented mini-deliverable using ${secondarySkill}.`,
      topics: [
        `${focusSkill} core mental models & architecture`,
        `Integrating ${secondarySkill} in reproducible workflows`,
        `Testing, edge cases & performance benchmarking`,
      ],
      practicalAssignment:
        weekNumber === weekCount
          ? `Deploy your end-to-end ${targetRole} capstone with README architecture diagram, eval metrics, and live demo.`
          : `Build a focused GitHub repository demonstrating ${focusSkill} + ${secondarySkill} with automated checks.`,
      resources: [
        {
          title: "Google Gemini API Developer Docs",
          type: "Docs" as const,
          url: "https://ai.google.dev/gemini-api/docs",
        },
        {
          title: "Roadmap.sh AI & Data Tracks",
          type: "Course" as const,
          url: "https://roadmap.sh",
        },
      ],
      tasks: [
        {
          id: `w${weekNumber}-t1`,
          title: `Study ${focusSkill} core concepts & patterns`,
          type: "Learn" as const,
        },
        {
          id: `w${weekNumber}-t2`,
          title: `Implement hands-on ${focusSkill} + ${secondarySkill} lab`,
          type: "Build" as const,
        },
        {
          id: `w${weekNumber}-t3`,
          title: `Document results & push clean commit to GitHub`,
          type: "Practice" as const,
        },
      ],
    };
  });

  return {
    targetRole,
    durationDays,
    currentSkills,
    missingSkills,
    improveSkills,
    weeks,
    completedTasks: [],
    isDemo: true,
  };
}

export async function chatWithCareerMentor(params: {
  messages: ChatMessage[];
  userMessage: string;
  profile: StudentProfile;
  latestResume?: ResumeAnalysis | null;
  activeRoadmap?: CareerRoadmap | null;
}): Promise<{ reply: string; isDemo: boolean }> {
  const { messages, userMessage, profile, latestResume, activeRoadmap } = params;

  if (!isGeminiConfigured()) {
    return {
      reply: buildDemoMentorReply(userMessage, profile, latestResume, activeRoadmap),
      isDemo: true,
    };
  }

  const ai = getClient();
  const contextBlock = `
STUDENT PROFILE:
- Name: ${profile.fullName || "Student"}
- Education: ${profile.degree || "Unspecified"} at ${profile.college || "University"} (Grad: ${profile.graduationYear || "N/A"})
- Target Role: ${profile.targetRole}
- Experience Level: ${profile.experienceLevel}
- Current Skills: ${profile.skills.join(", ") || "None listed yet"}
- Bio: ${profile.bio || "None"}

LATEST RESUME ANALYSIS:
${
  latestResume
    ? `- File: ${latestResume.fileName} | ATS Score: ${latestResume.atsScore}/100
- Detected Skills: ${latestResume.technicalSkills.join(", ")}
- Missing Keywords: ${latestResume.missingKeywords.join(", ")}
- Key Weaknesses: ${latestResume.weaknesses.join(" | ")}`
    : "- No resume uploaded yet."
}

ACTIVE ROADMAP:
${
  activeRoadmap
    ? `- Target: ${activeRoadmap.targetRole} (${activeRoadmap.durationDays}-day plan)
- Missing Priority Skills: ${activeRoadmap.missingSkills.map((s) => `${s.skill} (${s.priority})`).join(", ")}
- Completed Tasks: ${activeRoadmap.completedTasks.length}`
    : "- No active roadmap generated yet."
}`;

  const systemInstruction = `You are OpportunityAI's Personal Career Mentor — warm, razor-sharp, practical, and encouraging, speaking directly to an ambitious student.
Use the student's real profile, resume evaluation, and roadmap context below to give personalized, concrete advice (never generic fluff).
Format replies cleanly in Markdown with concise bullet points, concrete project ideas, or step-by-step action plans.
Never invent fake real-world job postings or unverified URLs.

${contextBlock}`;

  const conversationText = [
    ...messages.slice(-10).map((m) => `${m.role === "user" ? "Student" : "Mentor"}: ${m.content}`),
    `Student: ${userMessage}`,
  ].join("\n\n");

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: conversationText,
    config: {
      systemInstruction,
      temperature: 0.65,
    },
  });

  return {
    reply: response.text || "I could not generate a response right now. Please try again.",
    isDemo: false,
  };
}

function buildDemoMentorReply(
  userMessage: string,
  profile: StudentProfile,
  latestResume?: ResumeAnalysis | null,
  activeRoadmap?: CareerRoadmap | null
): string {
  const q = userMessage.toLowerCase();
  const target = profile.targetRole || "GenAI Engineer";
  const skills = profile.skills.length > 0 ? profile.skills.join(", ") : "Python and Git";

  if (q.includes("resume") || q.includes("ats") || q.includes("cv")) {
    return `**[Demo Mentor Mode — Add \`GEMINI_API_KEY\` for live Gemini responses]**

Looking at your **${target}** profile${latestResume ? ` and your latest resume (**${latestResume.atsScore}/100 ATS score**)` : ""}:

1. **Lead with Impact**: Rewrite your top 2 project bullets using *Action + Tech Stack + Measurable Result* (latency, accuracy, or user adoption).
2. **Close Keyword Gaps**: ${
      latestResume?.missingKeywords.length
        ? `Prioritize adding hands-on proof of **${latestResume.missingKeywords.slice(0, 4).join(", ")}**.`
        : `Ensure your skills section clearly highlights **${getRoleDefinition(target).coreSkills.slice(0, 4).join(", ")}**.`
    }
3. **Link Verification**: Place clickable GitHub and live deployment links directly beside each project title.`;
  }

  if (q.includes("project") || q.includes("portfolio") || q.includes("build")) {
    return `**[Demo Mentor Mode — Add \`GEMINI_API_KEY\` for live Gemini responses]**

Based on your current stack (**${skills}**) and target (**${target}**), here are 2 high-signal projects you can ship in 2–3 weeks:

- **1. Domain-Specific RAG Evaluator**: Build a document Q&A pipeline with citations, structured JSON extraction, and an automated 25-question accuracy benchmark.
- **2. End-to-End Telemetry Micro-App**: Deploy a clean Next.js + API backend showing real-time latency, error handling, and unit tests in CI.

Want me to break down the exact weekly milestones in the **Skill Gap & Roadmap** tool?`;
  }

  if (q.includes("internship") || q.includes("interview") || q.includes("prepare")) {
    return `**[Demo Mentor Mode — Add \`GEMINI_API_KEY\` for live Gemini responses]**

To stand out for **${target}** internships right now:

- **Technical Core**: Drill practical problem solving in ${profile.skills[0] || "Python"} alongside system fundamentals (APIs, SQL, and Git).
- **2-Minute Project Walkthrough**: Prepare a crisp story for your best project covering *why* you chose the architecture, one hard bug you fixed, and how you measured quality.
- **Skill Alignment**: ${
      activeRoadmap
        ? `Keep checking off your **${activeRoadmap.durationDays}-day ${activeRoadmap.targetRole} roadmap** (${activeRoadmap.completedTasks.length} tasks done so far!).`
        : "Generate a 30-day roadmap in AI Tools to target your highest-priority missing skills first."
    }`;
  }

  return `**[Demo Mentor Mode — Add \`GEMINI_API_KEY\` for live Gemini responses]**

Great question, ${profile.fullName?.split(" ")[0] || "there"}! Based on your **${target}** goal and current skills (**${skills}**):

- **Immediate Focus**: Strengthen one core gap (${getRoleDefinition(target).coreSkills.find((s) => !profile.skills.includes(s)) || "System Design"}) by building a small, deployed artifact rather than only watching tutorials.
- **Next Step in OpportunityAI**:
  1. Upload your latest PDF in **AI Resume Analyzer** to benchmark your ATS score.
  2. Check your match scores in **Explore Internships** to see which 1–2 missing skills unlock 90%+ fit.
  3. Generate a **30/60/90-Day Roadmap** to track weekly execution.

Ask me specifically about *resume edits*, *project ideas*, or *internship interview prep*!`;
}

