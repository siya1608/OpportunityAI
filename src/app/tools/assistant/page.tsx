import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AssistantClient } from "@/components/AssistantClient";
import { Footer } from "@/components/Footer";
import { ModeBanner } from "@/components/ModeBanner";
import { Navbar } from "@/components/Navbar";
import {
  getAuthenticatedProfile,
  listCareerRoadmaps,
  listChatSessions,
  listResumeAnalyses,
} from "@/lib/data-service";

export const dynamic = "force-dynamic";

export default async function AssistantPage() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    redirect("/auth");
  }

  const [sessions, resumes, roadmaps] = await Promise.all([
    listChatSessions(profile.id),
    listResumeAnalyses(profile.id),
    listCareerRoadmaps(profile.id),
  ]);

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
            AI Career <span className="text-[#FF2E88]">Assistant</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#9898A6]">
            A personal Gemini career mentor grounded in your student profile, resume score, and
            active roadmap.
          </p>
        </div>

        <AssistantClient
          initialSessions={sessions}
          targetRole={profile.targetRole}
          hasResume={resumes.length > 0}
          hasRoadmap={roadmaps.length > 0}
        />
      </main>
      <Footer />
    </div>
  );
}

