import { NextResponse } from "next/server";
import {
  deleteResumeAnalysis,
  getAuthenticatedProfile,
  listResumeAnalyses,
  saveResumeAnalysis,
} from "@/lib/data-service";
import { analyzeResumeWithGemini, extractTextFromPdfBuffer } from "@/lib/gemini";

export async function GET() {
  const profile = await getAuthenticatedProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const analyses = await listResumeAnalyses(profile.id);
  return NextResponse.json({ analyses });
}

export async function POST(request: Request) {
  try {
    const profile = await getAuthenticatedProfile();
    if (!profile) {
      return NextResponse.json({ error: "Please sign in to analyze your resume." }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const targetRoleInput = formData.get("targetRole");
    const targetRole =
      typeof targetRoleInput === "string" && targetRoleInput.trim()
        ? targetRoleInput.trim()
        : profile.targetRole || "GenAI Engineer";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach a PDF resume file." }, { status: 400 });
    }

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json({ error: "Only PDF resumes are supported." }, { status: 400 });
    }

    if (file.size > 6 * 1024 * 1024) {
      return NextResponse.json({ error: "PDF file must be 6MB or smaller." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);
    const extractedText = await extractTextFromPdfBuffer(pdfBuffer);

    const analysisData = await analyzeResumeWithGemini({
      pdfBuffer,
      extractedText,
      fileName: file.name,
      targetRole,
    });

    const saved = await saveResumeAnalysis(profile.id, analysisData, pdfBuffer);
    return NextResponse.json({ analysis: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Resume analysis failed";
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
    return NextResponse.json({ error: "Missing analysis id" }, { status: 400 });
  }
  await deleteResumeAnalysis(profile.id, id);
  return NextResponse.json({ ok: true });
}

