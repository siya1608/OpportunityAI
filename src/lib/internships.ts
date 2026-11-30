import type { InternshipDomain, InternshipListing, MatchedInternship, StudentProfile } from "@/types";

/**
 * Sample internship dataset for OpportunityAI.
 * Strictly labelled as illustrative sample listings so real organizations
 * or unverified application URLs are never fabricated.
 */
export const SAMPLE_INTERNSHIPS: InternshipListing[] = [
  {
    id: "sample-genai-01",
    role: "Generative AI Engineering Intern",
    company: "AetherMind Labs (Sample Listing)",
    isSample: true,
    domain: "AI / GenAI",
    compensation: "Paid",
    stipendLabel: "$1,400 / mo (Sample)",
    workMode: "Hybrid",
    location: "Bengaluru, IN / Hybrid",
    duration: "3 Months",
    requiredSkills: ["Python", "LLM APIs", "Prompt Engineering", "RAG", "TypeScript", "Vector Databases"],
    eligibility: "B.Tech / B.E. / M.Sc. CS or related (2026–2027 grads)",
    applicationUrl: "#sample-listing-genai-01",
    deadline: "Sample Cycle — Rolling Review",
    summary:
      "Prototype multi-step RAG workflows, structured evaluation pipelines, and user-facing AI copilots with modern foundation models.",
  },
  {
    id: "sample-genai-02",
    role: "Applied AI & Agentic Systems Intern",
    company: "Kinetix Neural Studio (Sample Listing)",
    isSample: true,
    domain: "AI / GenAI",
    compensation: "Paid",
    stipendLabel: "$1,600 / mo (Sample)",
    workMode: "Online",
    location: "Remote",
    duration: "6 Months",
    requiredSkills: ["Python", "Next.js", "TypeScript", "LLM APIs", "Function Calling", "REST APIs"],
    eligibility: "Undergraduate & Graduate students with 2+ AI projects",
    applicationUrl: "#sample-listing-genai-02",
    deadline: "Sample Cycle — 15th Next Month",
    summary:
      "Build full-stack interactive AI tools, tool-calling agents, and telemetry dashboards for developer productivity.",
  },
  {
    id: "sample-ds-01",
    role: "Data Science & Experimentation Intern",
    company: "QuantPulse Analytics (Sample Listing)",
    isSample: true,
    domain: "Data Science",
    compensation: "Paid",
    stipendLabel: "$1,100 / mo (Sample)",
    workMode: "Hybrid",
    location: "Hyderabad, IN",
    duration: "4 Months",
    requiredSkills: ["Python", "Pandas", "NumPy", "Scikit-learn", "SQL", "Statistics"],
    eligibility: "Students in CS, Data Science, Statistics, or Mathematics",
    applicationUrl: "#sample-listing-ds-01",
    deadline: "Sample Cycle — Rolling Review",
    summary:
      "Design predictive churn models, run A/B test power analyses, and build reproducible feature pipelines.",
  },
  {
    id: "sample-ds-02",
    role: "Computer Vision & ML Research Intern",
    company: "LumenGrid Robotics (Sample Listing)",
    isSample: true,
    domain: "Data Science",
    compensation: "Paid",
    stipendLabel: "$1,300 / mo (Sample)",
    workMode: "Offline",
    location: "Pune, IN",
    duration: "6 Months",
    requiredSkills: ["Python", "PyTorch", "TensorFlow", "Linear Algebra", "Git", "Docker"],
    eligibility: "Final-year undergrads or Master's candidates",
    applicationUrl: "#sample-listing-ds-02",
    deadline: null,
    summary:
      "Train and quantize lightweight vision models for real-time edge inference and automated quality inspection.",
  },
  {
    id: "sample-da-01",
    role: "Product Data Analytics Intern",
    company: "Veloce Commerce (Sample Listing)",
    isSample: true,
    domain: "Data Analytics",
    compensation: "Paid",
    stipendLabel: "$850 / mo (Sample)",
    workMode: "Online",
    location: "Remote",
    duration: "3 Months",
    requiredSkills: ["SQL", "Python", "Excel", "Power BI", "Statistics", "Data Visualization"],
    eligibility: "Open to all undergraduate streams with strong SQL skills",
    applicationUrl: "#sample-listing-da-01",
    deadline: "Sample Cycle — Open",
    summary:
      "Analyze user activation funnels, automate KPI reporting in SQL & BI tools, and partner with product managers.",
  },
  {
    id: "sample-da-02",
    role: "Civic & Open Data Insights Fellow",
    company: "OpenMetric Foundation (Sample Listing)",
    isSample: true,
    domain: "Data Analytics",
    compensation: "Unpaid",
    stipendLabel: "Unpaid / Academic Credit (Sample)",
    workMode: "Online",
    location: "Remote",
    duration: "2 Months",
    requiredSkills: ["SQL", "Tableau", "Data Cleaning", "Python", "Data Visualization"],
    eligibility: "First & second-year college students seeking portfolio experience",
    applicationUrl: "#sample-listing-da-02",
    deadline: null,
    summary:
      "Clean public urban datasets and publish interactive visual stories highlighting sustainability and transit metrics.",
  },
  {
    id: "sample-swe-01",
    role: "Full-Stack Software Engineering Intern",
    company: "Monolith Digital Systems (Sample Listing)",
    isSample: true,
    domain: "Software Engineering",
    compensation: "Paid",
    stipendLabel: "$1,500 / mo (Sample)",
    workMode: "Hybrid",
    location: "San Francisco, US / Hybrid",
    duration: "3 Months",
    requiredSkills: ["TypeScript", "React", "Next.js", "PostgreSQL", "Node.js", "Git"],
    eligibility: "Pursuing CS / Software Engineering degree",
    applicationUrl: "#sample-listing-swe-01",
    deadline: "Sample Cycle — Fall Cohort",
    summary:
      "Ship accessible, high-performance web applications, REST/GraphQL endpoints, and automated end-to-end test suites.",
  },
  {
    id: "sample-swe-02",
    role: "Backend & API Infrastructure Intern",
    company: "StrataCore Technologies (Sample Listing)",
    isSample: true,
    domain: "Software Engineering",
    compensation: "Paid",
    stipendLabel: "$1,250 / mo (Sample)",
    workMode: "Offline",
    location: "Mumbai, IN",
    duration: "4 Months",
    requiredSkills: ["Python", "FastAPI", "PostgreSQL", "Docker", "REST APIs", "Data Structures"],
    eligibility: "Pre-final or final-year engineering students",
    applicationUrl: "#sample-listing-swe-02",
    deadline: "Sample Cycle — Rolling Review",
    summary:
      "Build resilient microservices, optimize SQL query latency, and implement structured observability across APIs.",
  },
  {
    id: "sample-cloud-01",
    role: "Cloud Platform & DevOps Intern",
    company: "NimbusGrid Infrastructure (Sample Listing)",
    isSample: true,
    domain: "Cloud Computing",
    compensation: "Paid",
    stipendLabel: "$1,200 / mo (Sample)",
    workMode: "Online",
    location: "Remote",
    duration: "3 Months",
    requiredSkills: ["Docker", "Linux", "GCP", "AWS", "Git", "Python"],
    eligibility: "Students familiar with Linux containers and CI/CD basics",
    applicationUrl: "#sample-listing-cloud-01",
    deadline: null,
    summary:
      "Automate cloud deployments, write infrastructure-as-code templates, and monitor containerized workloads.",
  },
  {
    id: "sample-cloud-02",
    role: "Site Reliability & Cloud Native Intern",
    company: "HeliosScale Cloud (Sample Listing)",
    isSample: true,
    domain: "Cloud Computing",
    compensation: "Paid",
    stipendLabel: "$1,350 / mo (Sample)",
    workMode: "Hybrid",
    location: "London, UK / Hybrid",
    duration: "6 Months",
    requiredSkills: ["Docker", "Linux", "AWS", "SQL", "Node.js", "Git"],
    eligibility: "Undergraduates with cloud certification or homelab projects",
    applicationUrl: "#sample-listing-cloud-02",
    deadline: "Sample Cycle — Spring Cohort",
    summary:
      "Improve service reliability, automate zero-downtime rollouts, and build synthetic latency checks.",
  },
  {
    id: "sample-sec-01",
    role: "Application Security & AppSec Intern",
    company: "CipherVault Defense (Sample Listing)",
    isSample: true,
    domain: "Cybersecurity",
    compensation: "Paid",
    stipendLabel: "$1,300 / mo (Sample)",
    workMode: "Hybrid",
    location: "Bengaluru, IN",
    duration: "3 Months",
    requiredSkills: ["Cybersecurity", "Linux", "Python", "REST APIs", "Git", "SQL"],
    eligibility: "Students interested in OWASP, threat modeling, and secure coding",
    applicationUrl: "#sample-listing-sec-01",
    deadline: "Sample Cycle — Rolling Review",
    summary:
      "Conduct API security reviews, automate vulnerability scanning in CI, and harden authentication flows.",
  },
  {
    id: "sample-sec-02",
    role: "AI Red-Teaming & Cloud Security Intern",
    company: "SentinelNode Labs (Sample Listing)",
    isSample: true,
    domain: "Cybersecurity",
    compensation: "Unpaid",
    stipendLabel: "Unpaid / Research Fellowship (Sample)",
    workMode: "Online",
    location: "Remote",
    duration: "2 Months",
    requiredSkills: ["Cybersecurity", "Python", "LLM APIs", "Prompt Engineering", "Linux"],
    eligibility: "Students researching prompt injection defense and cloud security",
    applicationUrl: "#sample-listing-sec-02",
    deadline: null,
    summary:
      "Evaluate LLM guardrails against adversarial prompts and document reproducible mitigation playbooks.",
  },
];

export const INTERNSHIP_DOMAINS: InternshipDomain[] = [
  "AI / GenAI",
  "Data Science",
  "Data Analytics",
  "Software Engineering",
  "Cloud Computing",
  "Cybersecurity",
];

function normalizeSkill(skill: string): string {
  return skill.trim().toLowerCase().replace(/[^a-z0-9+.#]/g, "");
}

function getDomainAlignmentBonus(targetRole: string, domain: InternshipDomain): number {
  const role = targetRole.toLowerCase();
  if (role.includes("genai") && domain === "AI / GenAI") return 18;
  if (role.includes("ai") && (domain === "AI / GenAI" || domain === "Data Science")) return 15;
  if (role.includes("machine learning") && (domain === "Data Science" || domain === "AI / GenAI")) return 15;
  if (role.includes("data scientist") && (domain === "Data Science" || domain === "Data Analytics")) return 16;
  if (role.includes("data analyst") && domain === "Data Analytics") return 18;
  if (domain === "Software Engineering") return 8;
  return 4;
}

export function matchInternshipsForProfile(
  profile: Pick<StudentProfile, "skills" | "targetRole" | "locationPref">,
  extraSkills: string[] = [],
  savedIds: string[] = []
): MatchedInternship[] {
  const combinedSkills = Array.from(
    new Set([...(profile.skills || []), ...extraSkills].map((s) => s.trim()).filter(Boolean))
  );
  const normalizedUserSkills = combinedSkills.map(normalizeSkill);

  return SAMPLE_INTERNSHIPS.map((item) => {
    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    for (const req of item.requiredSkills) {
      const normReq = normalizeSkill(req);
      const isMatch = normalizedUserSkills.some(
        (u) => u === normReq || u.includes(normReq) || normReq.includes(u)
      );
      if (isMatch) {
        matchedSkills.push(req);
      } else {
        missingSkills.push(req);
      }
    }

    const skillRatio =
      item.requiredSkills.length > 0 ? matchedSkills.length / item.requiredSkills.length : 0;
    const domainBonus = getDomainAlignmentBonus(profile.targetRole || "", item.domain);

    const locPref = (profile.locationPref || "").toLowerCase();
    const locationBonus =
      (locPref.includes("remote") && item.workMode === "Online") ||
      (locPref.includes("hybrid") && item.workMode === "Hybrid") ||
      (locPref && item.location.toLowerCase().includes(locPref))
        ? 6
        : 0;

    // Score clamped between 24% and 98% so matches feel realistic and informative
    const rawScore = Math.round(skillRatio * 74 + domainBonus + locationBonus);
    const matchPercentage = Math.max(24, Math.min(98, rawScore));

    const matchReasons: string[] = [];
    if (matchedSkills.length > 0) {
      matchReasons.push(
        `Matches ${matchedSkills.length}/${item.requiredSkills.length} required skills (${matchedSkills.slice(0, 3).join(", ")}${matchedSkills.length > 3 ? "…" : ""}).`
      );
    } else {
      matchReasons.push(
        `Entry opportunity to build core skills in ${item.requiredSkills.slice(0, 3).join(", ")}.`
      );
    }

    if (domainBonus >= 15) {
      matchReasons.push(`Directly aligned with your target role: ${profile.targetRole}.`);
    }
    if (locationBonus > 0) {
      matchReasons.push(`Fits your ${item.workMode.toLowerCase()} work preference.`);
    }
    if (missingSkills.length > 0 && missingSkills.length <= 2) {
      matchReasons.push(`Only ${missingSkills.join(" & ")} needed to reach 95%+ readiness.`);
    }

    return {
      ...item,
      matchPercentage,
      matchedSkills,
      missingSkills,
      matchReasons,
      isSaved: savedIds.includes(item.id),
    };
  }).sort((a, b) => b.matchPercentage - a.matchPercentage);
}

