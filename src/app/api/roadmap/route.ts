import { NextResponse } from "next/server";
import {
  deleteCareerRoadmap,
  getAuthenticatedProfile,
  listCareerRoadmaps,
  listResumeAnalyses,
  saveCareerRoadmap,
  toggleRoadmapTask,
} from "@/lib/data-service";
import { generateRoadmapWithGemini } from "@/lib/gemini";

export async function GET() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const roadmaps = await listCareerRoadmaps(profile.id);
  return NextResponse.json({ roadmaps });
}

export async function POST(request: Request) {
  try {
    const profile = await getAuthenticatedProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      targetRole?: string;
      durationDays?: number;
      extraSkills?: string[];
    };

    const targetRole = body.targetRole?.trim() || profile.targetRole || "GenAI Engineer";
    const rawDays = Number(body.durationDays);
    const durationDays: 30 | 60 | 90 =
      rawDays === 60 ? 60 : rawDays === 90 ? 90 : 30;

    const resumes = await listResumeAnalyses(profile.id);
    const mergedSkills = Array.from(
      new Set([
        ...(profile.skills || []),
        ...(resumes[0]?.technicalSkills || []),
        ...(Array.isArray(body.extraSkills) ? body.extraSkills : []),
      ])
    );

    const generated = await generateRoadmapWithGemini({
      targetRole,
      durationDays,
      currentSkills: mergedSkills,
    });

    const saved = await saveCareerRoadmap(profile.id, generated);
    return NextResponse.json({ roadmap: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate roadmap";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const profile = await getAuthenticatedProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as { roadmapId?: string; taskId?: string };
    if (!body.roadmapId || !body.taskId) {
      return NextResponse.json({ error: "roadmapId and taskId are required" }, { status: 400 });
    }

    const updated = await toggleRoadmapTask(profile.id, body.roadmapId, body.taskId);
    if (!updated) {
      return NextResponse.json({ error: "Roadmap not found" }, { status: 404 });
    }

    return NextResponse.json({ roadmap: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update task";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing roadmap id" }, { status: 400 });
  }
  await deleteCareerRoadmap(profile.id, id);
  return NextResponse.json({ ok: true });
}

