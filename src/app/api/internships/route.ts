import { NextResponse } from "next/server";
import {
  getAuthenticatedProfile,
  listResumeAnalyses,
  listSavedInternshipIds,
  toggleSavedInternshipId,
} from "@/lib/data-service";
import { matchInternshipsForProfile } from "@/lib/internships";

export async function GET() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    const guestMatches = matchInternshipsForProfile(
      {
        skills: ["Python", "SQL", "Git"],
        targetRole: "GenAI Engineer",
        locationPref: "Remote / Hybrid",
      },
      [],
      []
    );
    return NextResponse.json({ internships: guestMatches, savedIds: [] });
  }

  const [resumes, savedIds] = await Promise.all([
    listResumeAnalyses(profile.id),
    listSavedInternshipIds(profile.id),
  ]);
  const resumeSkills = resumes[0]?.technicalSkills || [];
  const internships = matchInternshipsForProfile(profile, resumeSkills, savedIds);

  return NextResponse.json({ internships, savedIds });
}

export async function POST(request: Request) {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: "Sign in to bookmark internships." }, { status: 401 });
  }

  const body = (await request.json()) as { internshipId?: string };
  if (!body.internshipId) {
    return NextResponse.json({ error: "Missing internshipId" }, { status: 400 });
  }

  const savedIds = await toggleSavedInternshipId(profile.id, body.internshipId);
  return NextResponse.json({ savedIds });
}

