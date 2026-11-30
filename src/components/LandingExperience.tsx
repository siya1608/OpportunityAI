"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  FileSearch,
  Map,
  MessageSquare,
  Sparkles,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
};

const FEATURES = [
  {
    num: "01",
    title: "AI Resume Analyzer",
    subtitle: "PDF ATS Diagnostics",
    description:
      "Upload your PDF resume to receive an ATS-style score, technical skill extraction, project-by-project critique, and missing high-impact keywords.",
    href: "/tools/resume",
    icon: FileSearch,
    tag: "Gemini Multimodal",
  },
  {
    num: "02",
    title: "Smart Internship Matcher",
    subtitle: "Skill-Weighted Discovery",
    description:
      "Filter opportunities across GenAI, Data Science, SWE, Cloud, and Cybersecurity with transparent match scores and exact skill-fit explanations.",
    href: "/explore",
    icon: Compass,
    tag: "Match Engine",
  },
  {
    num: "03",
    title: "Skill Gap & Career Roadmap",
    subtitle: "30 / 60 / 90-Day Sprints",
    description:
      "Benchmark your skills against roles like GenAI Engineer or Data Scientist and generate a structured weekly learning plan with trackable labs.",
    href: "/tools/roadmap",
    icon: Map,
    tag: "Adaptive Planning",
  },
  {
    num: "04",
    title: "AI Career Assistant",
    subtitle: "Context-Aware Mentor",
    description:
      "Chat with a Gemini career mentor that already knows your profile, resume gaps, and active roadmap—ready for interview prep and project ideas.",
    href: "/tools/assistant",
    icon: MessageSquare,
    tag: "Conversational AI",
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create Profile",
    detail: "Set your degree, target engineering or data role, and current skill stack in 60 seconds.",
  },
  {
    step: "02",
    title: "Analyze",
    detail: "Run your PDF resume through Gemini AI to uncover your real ATS baseline and keyword gaps.",
  },
  {
    step: "03",
    title: "Discover",
    detail: "Explore matched internships ranked by skill overlap—understanding exactly why you fit.",
  },
  {
    step: "04",
    title: "Grow",
    detail: "Execute a personalized 30, 60, or 90-day roadmap with your personal AI mentor beside you.",
  },
];

export function LandingExperience({ isSignedIn }: { isSignedIn: boolean }) {
  return (
    <main className="bg-[#060608] text-[#F8F8FA]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#191922] bg-editorial-grid">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-[#FF2E88]/10 blur-[140px]"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-28">
          {/* Editorial Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#2C2028] bg-[#110C10] px-3.5 py-1.5 text-[11px] font-mono-tech uppercase tracking-[0.18em] text-[#F3A8C8]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF2E88]" />
              YOUR FUTURE. REIMAGINED BY AI.
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[0.96] tracking-[-0.03em] text-white sm:text-6xl xl:text-[4.6rem]">
              YOUR NEXT BIG{" "}
              <span className="text-[#FF2E88]">OPPORTUNITY</span>{" "}
              STARTS{" "}
              <span className="relative inline-block text-[#FF2E88]">
                HERE.
                <span className="absolute -bottom-1 left-0 h-[3px] w-full bg-[#FF2E88]" />
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-relaxed text-[#A3A3B2] sm:text-lg">
              An intelligent career companion that helps students discover internships, analyze
              their skills, and build a future-ready career.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/explore"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#FF2E88] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-all hover:bg-[#FF5CA8] hover:shadow-[0_0_32px_rgba(255,46,136,0.45)]"
              >
                Explore Opportunities
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <Link
                href={isSignedIn ? "/dashboard" : "/auth"}
                className="inline-flex items-center gap-2 rounded-full border border-[#2C2C38] bg-[#0D0D12] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#FF2E88] hover:text-[#FF5CA8]"
              >
                {isSignedIn ? "Open Dashboard" : "Start Your Journey"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Minimal Editorial Spec Strip */}
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-[#1D1D26] pt-6">
              <div>
                <div className="font-display text-2xl font-bold text-white">04</div>
                <div className="mt-0.5 text-[11px] font-mono-tech uppercase tracking-wider text-[#9898A6]">
                  Core AI Engines
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#FF2E88]">PDF</div>
                <div className="mt-0.5 text-[11px] font-mono-tech uppercase tracking-wider text-[#9898A6]">
                  Gemini ATS Review
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-white">90D</div>
                <div className="mt-0.5 text-[11px] font-mono-tech uppercase tracking-wider text-[#9898A6]">
                  Skill Roadmaps
                </div>
              </div>
            </div>
          </motion.div>

          {/* Architectural Hero Visual Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="relative overflow-hidden rounded-3xl border border-[#262632] bg-[#0B0B10] p-2.5">
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
                  <Image
                    src="/images/hero-architecture.jpg"
                    alt="Futuristic monochrome and neon pink architectural AI monolith"
                    fill
                    priority
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-transparent to-transparent opacity-80" />

                  {/* Editorial floating telemetry */}
                  <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-[#060608]/80 px-3 py-1 text-[10px] font-mono-tech uppercase tracking-widest text-white backdrop-blur-sm">
                    SYS // CAREER_INTEL_V2
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-[#2B2B38] bg-[#0A0A0F]/90 p-4 backdrop-blur-md">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono-tech uppercase tracking-wider text-[#FF5CA8]">
                        Readiness Signal
                      </span>
                      <span className="font-mono-tech text-xs font-semibold text-white">
                        92% Match
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-[#C7C7D4]">
                      GenAI Engineer · RAG + TypeScript + Evaluation Harnesses
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 1: THE PROBLEM */}
      <section className="border-b border-[#181820] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#FF2E88]">
                01 // THE PROBLEM
              </div>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl">
                TALENT IS EVERYWHERE.{" "}
                <span className="text-[#9898A6]">DIRECTION IS NOT.</span>
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-3 lg:col-span-7">
              <div className="rounded-2xl border border-[#1E1E27] bg-[#0B0B0F] p-6 transition-colors hover:border-[#34232E]">
                <div className="font-mono-tech text-xs text-[#FF2E88]">01 / NOISE</div>
                <h3 className="mt-3 font-display text-lg font-bold text-white">
                  Blind Applications
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9898A6]">
                  Students apply to dozens of roles without knowing why ATS filters reject their
                  resumes or which keywords matter.
                </p>
              </div>

              <div className="rounded-2xl border border-[#1E1E27] bg-[#0B0B0F] p-6 transition-colors hover:border-[#34232E]">
                <div className="font-mono-tech text-xs text-[#FF2E88]">02 / DRIFT</div>
                <h3 className="mt-3 font-display text-lg font-bold text-white">
                  Tutorial Overload
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9898A6]">
                  Endless playlists create false confidence without addressing the exact skill gaps
                  hiring teams test in interviews.
                </p>
              </div>

              <div className="rounded-2xl border border-[#1E1E27] bg-[#0B0B0F] p-6 transition-colors hover:border-[#34232E]">
                <div className="font-mono-tech text-xs text-[#FF2E88]">03 / SILENCE</div>
                <h3 className="mt-3 font-display text-lg font-bold text-white">
                  Zero Feedback Loop
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9898A6]">
                  Generic career advice ignores your actual projects, degree timeline, and target
                  engineering domain.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 2: THE SOLUTION */}
      <section className="border-b border-[#181820] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="grid items-center gap-12 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#23232F] bg-[#0B0B10] p-2">
                <div className="relative aspect-video overflow-hidden rounded-2xl">
                  <Image
                    src="/images/ai-prism.jpg"
                    alt="Sculptural black glass neural prism with neon pink refraction"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-6">
              <div className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#FF2E88]">
                02 // INTRODUCING OPPORTUNITYAI
              </div>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-[1.04] tracking-tight text-white sm:text-5xl">
                ONE INTELLIGENT ENGINE FOR YOUR{" "}
                <span className="text-[#FF2E88]">ENTIRE LAUNCH.</span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#A3A3B2]">
                Discover opportunities. Understand your potential. Build the career you deserve.
                OpportunityAI unites resume intelligence, skill-based internship matching,
                structured learning sprints, and Gemini mentoring into one focused workspace.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                {["Resume Diagnostics", "Skill-Match Ranking", "30/60/90 Roadmaps", "Gemini Mentor"].map(
                  (pill) => (
                    <span
                      key={pill}
                      className="rounded-full border border-[#2B2028] bg-[#110C10] px-4 py-1.5 text-xs font-medium text-[#F3A8C8]"
                    >
                      {pill}
                    </span>
                  )
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 3: FOUR CORE FEATURES */}
      <section className="border-b border-[#181820] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <div className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#FF2E88]">
                03 // FOUR CORE CAPABILITIES
              </div>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                PRECISION TOOLS. <span className="text-[#FF2E88]">ZERO BLOAT.</span>
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#9898A6]">
              Focused exclusively on the four workflows that actually move a student from uncertain
              applicant to internship-ready engineer.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.num}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                >
                  <Link
                    href={feat.href}
                    className="group flex h-full flex-col justify-between rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF2E88]/70 hover:bg-[#0F0E14]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-xs font-semibold tracking-widest text-[#FF2E88]">
                          FEATURE {feat.num} · {feat.tag}
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#262632] bg-[#13131A] text-[#FF2E88] transition-colors group-hover:bg-[#FF2E88] group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>

                      <h3 className="mt-6 font-display text-2xl font-bold text-white">
                        {feat.title}
                      </h3>
                      <div className="mt-1 text-xs font-mono-tech uppercase tracking-wider text-[#9898A6]">
                        {feat.subtitle}
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-[#A3A3B2]">
                        {feat.description}
                      </p>
                    </div>

                    <div className="mt-8 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors group-hover:text-[#FF5CA8]">
                      Launch Module
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: HOW IT WORKS */}
      <section id="how-it-works" className="border-b border-[#181820] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="mb-14 max-w-2xl">
            <div className="text-xs font-mono-tech uppercase tracking-[0.2em] text-[#FF2E88]">
              04 // HOW IT WORKS
            </div>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              FROM POTENTIAL TO <span className="text-[#FF2E88]">OFFER-READY.</span>
            </h2>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="relative rounded-2xl border border-[#1E1E28] bg-[#0B0B0F] p-6"
              >
                <div className="font-display text-4xl font-extrabold text-[#FF2E88]/85">
                  {item.step}
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-white">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#9898A6]">{item.detail}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: FINAL CTA */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="relative overflow-hidden rounded-[2rem] border border-[#2B2029] bg-[#0B0A0F] px-6 py-16 sm:px-14 sm:py-20"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-56 w-80 -translate-x-1/2 rounded-full bg-[#FF2E88]/15 blur-[100px]"
            />
            <div className="relative">
              <div className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#FF5CA8]">
                READY FOR LIFT-OFF
              </div>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight text-white sm:text-5xl">
                BUILD THE CAREER YOU <span className="text-[#FF2E88]">DESERVE.</span>
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#A3A3B2] sm:text-base">
                Analyze your resume in seconds, uncover your skill gaps, and map your next 30 to 90
                days with AI built specifically for students.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href={isSignedIn ? "/dashboard" : "/auth"}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF2E88] px-8 py-4 text-xs font-bold uppercase tracking-[0.14em] text-white transition-all hover:bg-[#FF5CA8] hover:shadow-[0_0_32px_rgba(255,46,136,0.45)]"
                >
                  {isSignedIn ? "Go to Dashboard" : "Get Started Free"}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-2 rounded-full border border-[#2C2C38] bg-[#111117] px-8 py-4 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-[#FF2E88]"
                >
                  Browse Internships
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}

