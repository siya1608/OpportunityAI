import { NextResponse } from "next/server";
import { getAuthenticatedProfile, updateAuthenticatedProfile } from "@/lib/data-service";

export async function GET() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ profile });
}

export async function PUT(request: Request) {
  try {
    const current = await getAuthenticatedProfile();
    if (!current) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      fullName?: string;
      college?: string;
      degree?: string;
      graduationYear?: string;
      targetRole?: string;
      experienceLevel?: string;
      locationPref?: string;
      bio?: string;
      skills?: string[];
      careerInterests?: string;
    };

    const updated = await updateAuthenticatedProfile(current.id, {
      fullName: typeof body.fullName === "string" ? body.fullName.trim() : current.fullName,
      college: typeof body.college === "string" ? body.college.trim() : current.college,
      degree: typeof body.degree === "string" ? body.degree.trim() : current.degree,
      graduationYear:
        typeof body.graduationYear === "string"
          ? body.graduationYear.trim()
          : current.graduationYear,
      targetRole:
        typeof body.targetRole === "string" ? body.targetRole.trim() : current.targetRole,
      experienceLevel:
        typeof body.experienceLevel === "string"
          ? body.experienceLevel.trim()
          : current.experienceLevel,
      locationPref:
        typeof body.locationPref === "string"
          ? body.locationPref.trim()
          : current.locationPref,
      bio: typeof body.bio === "string" ? body.bio.trim() : current.bio,
      skills: Array.isArray(body.skills)
        ? Array.from(new Set(body.skills.map((s) => s.trim()).filter(Boolean)))
        : current.skills,
      careerInterests:
        typeof body.careerInterests === "string"
          ? body.careerInterests.trim()
          : current.careerInterests,
    });

    return NextResponse.json({ profile: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update profile";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

