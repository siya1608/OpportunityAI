import { NextResponse } from "next/server";
import {
  getAuthenticatedProfile,
  listCareerRoadmaps,
  listChatSessions,
  listResumeAnalyses,
  removeChatSession,
  saveChatExchange,
} from "@/lib/data-service";
import { chatWithCareerMentor } from "@/lib/gemini";

export async function GET() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sessions = await listChatSessions(profile.id);
  return NextResponse.json({ sessions });
}

export async function POST(request: Request) {
  try {
    const profile = await getAuthenticatedProfile();
    if (!profile) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      sessionId?: string | null;
      message?: string;
    };

    const userMessage = (body.message || "").trim();
    if (!userMessage) {
      return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
    }

    const [sessions, resumes, roadmaps] = await Promise.all([
      listChatSessions(profile.id),
      listResumeAnalyses(profile.id),
      listCareerRoadmaps(profile.id),
    ]);

    const existingSession = body.sessionId
      ? sessions.find((s) => s.id === body.sessionId)
      : undefined;

    const { reply, isDemo } = await chatWithCareerMentor({
      messages: existingSession?.messages || [],
      userMessage,
      profile,
      latestResume: resumes[0] || null,
      activeRoadmap: roadmaps[0] || null,
    });

    const title =
      existingSession?.title ||
      (userMessage.length > 44 ? `${userMessage.slice(0, 44)}…` : userMessage);

    const updatedSession = await saveChatExchange(
      profile.id,
      existingSession?.id || null,
      title,
      userMessage,
      reply
    );

    return NextResponse.json({ session: updatedSession, isDemo });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to get AI mentor reply";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const sessionId = searchParams.get("sessionId");
  if (!sessionId) {
    return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
  }
  await removeChatSession(profile.id, sessionId);
  return NextResponse.json({ ok: true });
}

