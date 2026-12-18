import { Footer } from "@/components/Footer";
import { InternshipExplorerClient } from "@/components/InternshipExplorerClient";
import { ModeBanner } from "@/components/ModeBanner";
import { Navbar } from "@/components/Navbar";
import {
  getAuthenticatedProfile,
  listResumeAnalyses,
  listSavedInternshipIds,
} from "@/lib/data-service";
import { matchInternshipsForProfile } from "@/lib/internships";

export const dynamic = "force-dynamic";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ listing?: string }>;
}) {
  const { listing } = await searchParams;
  const profile = await getAuthenticatedProfile();

  let resumeSkills: string[] = [];
  let savedIds: string[] = [];
  if (profile) {
    const [resumes, saved] = await Promise.all([
      listResumeAnalyses(profile.id),
      listSavedInternshipIds(profile.id),
    ]);
    resumeSkills = resumes[0]?.technicalSkills || [];
    savedIds = saved;
  }

  const effectiveProfile = profile || {
    skills: ["Python", "SQL", "Git"],
    targetRole: "GenAI Engineer",
    locationPref: "Remote / Hybrid",
  };

  const combinedSkills = Array.from(
    new Set([...effectiveProfile.skills, ...resumeSkills])
  );
  const matched = matchInternshipsForProfile(effectiveProfile, resumeSkills, savedIds);

  return (
    <div className="flex min-h-screen flex-col bg-[#060608]">
      <Navbar initialUser={profile} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <ModeBanner />

        <div className="mb-8">
          <div className="text-xs font-mono-tech uppercase tracking-[0.18em] text-[#FF5CA8]">
            FEATURE 02 // SMART INTERNSHIP MATCHER
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
            Explore Matched <span className="text-[#FF2E88]">Internships</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#9898A6]">
            Filter across AI/GenAI, Data Science, Analytics, Software Engineering, Cloud, and
            Cybersecurity—ranked dynamically by skill compatibility.
          </p>
        </div>

        <InternshipExplorerClient
          initialInternships={matched}
          isSignedIn={Boolean(profile)}
          userSkills={combinedSkills}
          targetRole={effectiveProfile.targetRole}
          initialListingId={listing}
        />
      </main>
      <Footer />
    </div>
  );
}

