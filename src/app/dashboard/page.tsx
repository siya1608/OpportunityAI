import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowUpRight,
  Compass,
  FileSearch,
  Map,
  MessageSquare,
  Settings,
  Sparkles,
} from "lucide-react";
import { Footer } from "@/components/Footer";
import { ModeBanner } from "@/components/ModeBanner";
import { Navbar } from "@/components/Navbar";
import {
  getAuthenticatedProfile,
  listCareerRoadmaps,
  listResumeAnalyses,
  listSavedInternshipIds,
} from "@/lib/data-service";
import { matchInternshipsForProfile } from "@/lib/internships";
import type { StudentProfile } from "@/types";

export const dynamic = "force-dynamic";

function computeProfileCompletion(p: StudentProfile): number {
  const checks = [
    Boolean(p.fullName?.trim()),
    Boolean(p.college?.trim()),
    Boolean(p.degree?.trim()),
    Boolean(p.graduationYear?.trim()),
    Boolean(p.targetRole?.trim()),
    Boolean(p.bio?.trim()),
    (p.skills?.length || 0) >= 3,
  ];
  const score = Math.round((checks.filter(Boolean).length / checks.length) * 100);
  return score;
}

export default async function DashboardPage() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect("/auth");
  }

  const [resumes, roadmaps, savedIds] = await Promise.all([
    listResumeAnalyses(profile.id),
    listCareerRoadmaps(profile.id),
    listSavedInternshipIds(profile.id),
  ]);

  const latestResume = resumes[0] || null;
  const activeRoadmap = roadmaps[0] || null;

  const totalRoadmapTasks = activeRoadmap
    ? activeRoadmap.weeks.reduce((acc, w) => acc + w.tasks.length, 0)
    : 0;
  const completedRoadmapTasks = activeRoadmap ? activeRoadmap.completedTasks.length : 0;
  const roadmapProgress =
    totalRoadmapTasks > 0
      ? Math.round((completedRoadmapTasks / totalRoadmapTasks) * 100)
      : 0;

  const profileCompletion = computeProfileCompletion(profile);
  const topMatches = matchInternshipsForProfile(
    profile,
    latestResume?.technicalSkills || [],
    savedIds
  ).slice(0, 3);

  const quickTools = [
    {
      title: "AI Resume Analyzer",
      desc: latestResume ? `Last ATS score: ${latestResume.atsScore}/100` : "Upload PDF for ATS review",
      href: "/tools/resume",
      icon: FileSearch,
    },
    {
      title: "Internship Matcher",
      desc: `${topMatches[0]?.matchPercentage ?? 0}% top match for ${profile.targetRole}`,
      href: "/explore",
      icon: Compass,
    },
    {
      title: "Skill Gap & Roadmap",
      desc: activeRoadmap
        ? `${activeRoadmap.durationDays}-Day ${activeRoadmap.targetRole} Plan`
        : "Generate 30/60/90-day sprint",
      href: "/tools/roadmap",
      icon: Map,
    },
    {
      title: "AI Career Assistant",
      desc: "Ask your Gemini career mentor",
      href: "/tools/assistant",
      icon: MessageSquare,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#060608]">
      <Navbar initialUser={profile} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <ModeBanner />

        {/* Welcome Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1C1C24] pb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.18em] text-[#FF5CA8]">
              <Sparkles className="h-3.5 w-3.5 text-[#FF2E88]" />
              CAREER COMMAND CENTER
            </div>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
              Welcome, <span className="text-[#FF2E88]">{profile.fullName || "Student"}</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#9898A6]">
              Target Track: <span className="text-white font-medium">{profile.targetRole}</span>
              {profile.college ? ` · ${profile.college}` : ""}
              {profile.email ? ` · ${profile.email}` : ""}
            </p>
          </div>

          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-full border border-[#282834] bg-[#0E0E13] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#FF2E88]"
          >
            <Settings className="h-3.5 w-3.5 text-[#FF2E88]" />
            Edit Profile &amp; Skills
          </Link>
        </div>

        {/* Core 3 Metric Cards */}
        <section className="mt-8 grid gap-5 md:grid-cols-3">
          {/* Profile Completion */}
          <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono-tech uppercase tracking-wider text-[#9898A6]">
                Profile Completion
              </span>
              <span className="font-display text-2xl font-extrabold text-white">
                {profileCompletion}%
              </span>
            </div>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#1A1A22]">
              <div
                className="h-full rounded-full bg-[#FF2E88] transition-all"
                style={{ width: `${profileCompletion}%` }}
              />
            </div>
            <p className="mt-4 text-xs text-[#9898A6]">
              {profile.skills.length} skills active in your stack.{" "}
              <Link href="/profile" className="text-[#FF5CA8] hover:underline">
                Update profile →
              </Link>
            </p>
          </div>

          {/* Resume Score */}
          <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono-tech uppercase tracking-wider text-[#9898A6]">
                Resume ATS Score
              </span>
              <span className="font-display text-2xl font-extrabold text-[#FF2E88]">
                {latestResume ? `${latestResume.atsScore}/100` : "—"}
              </span>
            </div>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#1A1A22]">
              <div
                className="h-full rounded-full bg-[#FF2E88]"
                style={{ width: `${latestResume ? latestResume.atsScore : 0}%` }}
              />
            </div>
            <p className="mt-4 text-xs text-[#9898A6]">
              {latestResume ? (
                <>
                  Latest: <span className="text-white">{latestResume.fileName}</span>.{" "}
                  <Link href="/tools/resume" className="text-[#FF5CA8] hover:underline">
                    View report →
                  </Link>
                </>
              ) : (
                <>
                  No PDF evaluated yet.{" "}
                  <Link href="/tools/resume" className="text-[#FF5CA8] hover:underline">
                    Upload PDF →
                  </Link>
                </>
              )}
            </p>
          </div>

          {/* Skill Roadmap Progress */}
          <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono-tech uppercase tracking-wider text-[#9898A6]">
                Skill Roadmap Progress
              </span>
              <span className="font-display text-2xl font-extrabold text-white">
                {activeRoadmap ? `${roadmapProgress}%` : "—"}
              </span>
            </div>
            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#1A1A22]">
              <div
                className="h-full rounded-full bg-[#FF2E88]"
                style={{ width: `${roadmapProgress}%` }}
              />
            </div>
            <p className="mt-4 text-xs text-[#9898A6]">
              {activeRoadmap ? (
                <>
                  {completedRoadmapTasks}/{totalRoadmapTasks} tasks done ({activeRoadmap.targetRole}
                  ).{" "}
                  <Link href="/tools/roadmap" className="text-[#FF5CA8] hover:underline">
                    Continue →
                  </Link>
                </>
              ) : (
                <>
                  No roadmap created yet.{" "}
                  <Link href="/tools/roadmap" className="text-[#FF5CA8] hover:underline">
                    Generate plan →
                  </Link>
                </>
              )}
            </p>
          </div>
        </section>

        {/* Quick Access to the 4 Core Features */}
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-white">Core AI Workspace</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group rounded-2xl border border-[#20202A] bg-[#0B0B0F] p-5 transition-all hover:-translate-y-0.5 hover:border-[#FF2E88]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#262632] bg-[#13131A] text-[#FF2E88]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#6F6F7D] transition-colors group-hover:text-[#FF5CA8]" />
                  </div>
                  <div className="mt-4 font-display text-base font-bold text-white">
                    {tool.title}
                  </div>
                  <p className="mt-1 text-xs text-[#9898A6]">{tool.desc}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recommended Internships */}
        <section className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Top Recommended Internships
              </h2>
              <p className="mt-0.5 text-xs text-[#9898A6]">
                Clearly labelled sample listings ranked by overlap with your skills and target role.
              </p>
            </div>
            <Link
              href="/explore"
              className="text-xs font-bold uppercase tracking-wider text-[#FF5CA8] hover:underline"
            >
              Explore All Listings →
            </Link>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {topMatches.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#2D202A] bg-[#140E13] px-3 py-1 text-[11px] font-mono-tech text-[#F3A8C8]">
                      {item.domain}
                    </span>
                    <span className="font-display text-lg font-extrabold text-[#FF2E88]">
                      {item.matchPercentage}% Fit
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold text-white">{item.role}</h3>
                  <div className="mt-1 text-xs text-[#9898A6]">{item.company}</div>
                  <p className="mt-3 text-xs leading-relaxed text-[#B0B0BE]">
                    {item.matchReasons[0]}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#1A1A23] pt-4 text-xs text-[#9898A6]">
                  <span>
                    {item.workMode} · {item.compensation}
                  </span>
                  <Link
                    href={`/explore?listing=${encodeURIComponent(item.id)}`}
                    className="font-semibold text-white hover:text-[#FF5CA8]"
                  >
                    Inspect →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

