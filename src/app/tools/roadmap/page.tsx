import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/Footer";
import { ModeBanner } from "@/components/ModeBanner";
import { Navbar } from "@/components/Navbar";
import { RoadmapClient } from "@/components/RoadmapClient";
import {
  getAuthenticatedProfile,
  listCareerRoadmaps,
  listResumeAnalyses,
} from "@/lib/data-service";

import { TARGET_ROLES } from "@/lib/career-roles";

export const dynamic = "force-dynamic";

export default async function RoadmapPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const { role } = await searchParams;
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect("/auth");
  }

  const matchedQueryRole = role
    ? TARGET_ROLES.find((r) => r.role.toLowerCase() === role.toLowerCase())?.role
    : undefined;
  const defaultRole = matchedQueryRole || profile.targetRole;

  const [roadmaps, resumes] = await Promise.all([
    listCareerRoadmaps(profile.id),
    listResumeAnalyses(profile.id),
  ]);

  const mergedSkills = Array.from(
    new Set([...(profile.skills || []), ...(resumes[0]?.technicalSkills || [])])
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#060608]">
      <Navbar initialUser={profile} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <ModeBanner />

        <div className="mb-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-mono-tech uppercase tracking-wider text-[#9898A6] hover:text-[#FF5CA8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
            AI Skill Gap &amp; <span className="text-[#FF2E88]">Career Roadmap</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#9898A6]">
            Benchmark your skills against top AI &amp; Data careers and execute a structured 30, 60,
            or 90-day learning plan.
          </p>
        </div>

        <RoadmapClient
          initialRoadmaps={roadmaps}
          defaultRole={defaultRole}
          userSkills={mergedSkills}
        />
      </main>
      <Footer />
    </div>
  );
}

