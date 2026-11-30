import type { TargetRole } from "@/types";

export interface RoleDefinition {
  role: TargetRole;
  tagline: string;
  coreSkills: string[];
  advancedSkills: string[];
  tools: string[];
}

export const TARGET_ROLES: RoleDefinition[] = [
  {
    role: "GenAI Engineer",
    tagline: "Build LLM agents, RAG pipelines, eval harnesses, and multimodal AI products.",
    coreSkills: ["Python", "TypeScript", "LLM APIs", "Prompt Engineering", "RAG", "Vector Databases"],
    advancedSkills: ["Agentic Workflows", "Model Evaluation", "Fine-Tuning", "Structured Outputs", "Function Calling"],
    tools: ["Gemini API", "LangGraph", "Next.js", "PostgreSQL / pgvector", "Docker"],
  },
  {
    role: "AI Engineer",
    tagline: "Architect end-to-end applied intelligence systems from inference to production UI.",
    coreSkills: ["Python", "FastAPI", "Machine Learning", "PyTorch", "REST APIs", "SQL"],
    advancedSkills: ["Model Serving", "System Design", "CI/CD for ML", "Latency Optimization", "Observability"],
    tools: ["Docker", "Cloud Run", "Hugging Face", "Git", "Redis"],
  },
  {
    role: "Data Scientist",
    tagline: "Turn noisy datasets into predictive models, experiments, and product insights.",
    coreSkills: ["Python", "Pandas", "NumPy", "Scikit-learn", "Statistics", "SQL"],
    advancedSkills: ["A/B Testing", "Feature Engineering", "Time Series", "XGBoost", "Bayesian Inference"],
    tools: ["Jupyter", "Matplotlib", "Seaborn", "BigQuery", "MLflow"],
  },
  {
    role: "Data Analyst",
    tagline: "Uncover business signals through SQL, BI dashboards, and cohort storytelling.",
    coreSkills: ["SQL", "Excel", "Python", "Data Visualization", "Statistics", "Data Cleaning"],
    advancedSkills: ["Cohort Analysis", "Funnel Metrics", "KPI Design", "ETL Concepts", "Storytelling"],
    tools: ["Power BI", "Tableau", "Looker Studio", "PostgreSQL", "Google Sheets"],
  },
  {
    role: "Machine Learning Engineer",
    tagline: "Train, optimize, and scale deep learning and classical ML pipelines in production.",
    coreSkills: ["Python", "PyTorch", "TensorFlow", "Linear Algebra", "Data Structures", "Git"],
    advancedSkills: ["Distributed Training", "ONNX / Quantization", "Feature Stores", "MLOps", "Kubernetes"],
    tools: ["Weights & Biases", "Docker", "Kubernetes", "CUDA", "Apache Spark"],
  },
];

export const COMMON_STUDENT_SKILLS = [
  "Python",
  "TypeScript",
  "JavaScript",
  "React",
  "Next.js",
  "SQL",
  "PostgreSQL",
  "PyTorch",
  "TensorFlow",
  "Scikit-learn",
  "Pandas",
  "NumPy",
  "LLM APIs",
  "Prompt Engineering",
  "RAG",
  "Vector Databases",
  "FastAPI",
  "Node.js",
  "Docker",
  "AWS",
  "GCP",
  "Git",
  "Linux",
  "Cybersecurity",
  "Power BI",
  "Tableau",
  "Statistics",
  "Data Structures",
  "Tailwind CSS",
  "REST APIs",
];

export function getRoleDefinition(roleName: string): RoleDefinition {
  return (
    TARGET_ROLES.find((r) => r.role.toLowerCase() === roleName.toLowerCase()) ??
    TARGET_ROLES[0]
  );
}

