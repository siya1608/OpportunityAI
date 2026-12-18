import crypto from "crypto";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  demoDeleteChatSession,
  demoDeleteResume,
  demoDeleteRoadmap,
  demoGetProfile,
  demoGetSavedInternships,
  demoListChats,
  demoListResumes,
  demoListRoadmaps,
  demoSaveChatSession,
  demoSaveResume,
  demoSaveRoadmap,
  demoToggleRoadmapTask,
  demoToggleSavedInternship,
  demoUpdateProfile,
  getDemoSessionUserId,
} from "@/lib/demo-store";
import type {
  CareerRoadmap,
  ChatMessage,
  ChatSession,
  ResumeAnalysis,
  StudentProfile,
} from "@/types";

export async function getAuthenticatedProfile(): Promise<StudentProfile | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return null;
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;

      const { data: row } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (!row) {
        const fresh: StudentProfile = {
          id: user.id,
          email: user.email || "",
          fullName: (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "Student",
          college: "",
          degree: "",
          graduationYear: "2027",
          targetRole: "GenAI Engineer",
          experienceLevel: "Student / Beginner",
          locationPref: "Remote / Hybrid",
          bio: "",
          skills: ["Python", "Git"],
          careerInterests: "",
          updatedAt: new Date().toISOString(),
        };
        await supabase.from("profiles").upsert({
          id: fresh.id,
          email: fresh.email,
          full_name: fresh.fullName,
          target_role: fresh.targetRole,
          experience_level: fresh.experienceLevel,
          location_pref: fresh.locationPref,
          graduation_year: fresh.graduationYear,
          skills: fresh.skills,
          career_interests: fresh.careerInterests,
        });
        return fresh;
      }

      return {
        id: row.id,
        email: row.email || user.email || "",
        fullName: row.full_name || "",
        college: row.college || "",
        degree: row.degree || "",
        graduationYear: row.graduation_year || "",
        targetRole: row.target_role || "GenAI Engineer",
        experienceLevel: row.experience_level || "Student / Beginner",
        locationPref: row.location_pref || "Remote / Hybrid",
        bio: row.bio || "",
        skills: Array.isArray(row.skills) ? row.skills : [],
        careerInterests: row.career_interests || "",
        updatedAt: row.updated_at || new Date().toISOString(),
        createdAt: row.created_at,
      };
    } catch {
      return null;
    }
  }

  const demoUserId = await getDemoSessionUserId();
  if (!demoUserId) return null;
  return demoGetProfile(demoUserId);
}

export async function updateAuthenticatedProfile(
  userId: string,
  updates: Partial<StudentProfile>
): Promise<StudentProfile | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const payload: Record<string, unknown> = {
      id: userId,
      full_name: updates.fullName,
      college: updates.college,
      degree: updates.degree,
      graduation_year: updates.graduationYear,
      target_role: updates.targetRole,
      experience_level: updates.experienceLevel,
      location_pref: updates.locationPref,
      bio: updates.bio,
      skills: updates.skills,
      career_interests: updates.careerInterests,
      updated_at: new Date().toISOString(),
    };
    if (updates.email) {
      payload.email = updates.email;
    }

    const { data, error } = await supabase
      .from("profiles")
      .upsert(payload)
      .select()
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to update profile");
    return {
      id: data.id,
      email: data.email || "",
      fullName: data.full_name || "",
      college: data.college || "",
      degree: data.degree || "",
      graduationYear: data.graduation_year || "",
      targetRole: data.target_role || "GenAI Engineer",
      experienceLevel: data.experience_level || "",
      locationPref: data.location_pref || "",
      bio: data.bio || "",
      skills: Array.isArray(data.skills) ? data.skills : [],
      careerInterests: data.career_interests || "",
      updatedAt: data.updated_at,
      createdAt: data.created_at,
    };
  }

  return demoUpdateProfile(userId, updates);
}

export async function listResumeAnalyses(userId: string): Promise<ResumeAnalysis[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("resume_analyses")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(12);

    return (data || []).map((row) => ({
      id: row.id,
      userId: row.user_id,
      fileName: row.file_name,
      atsScore: row.ats_score,
      summary: row.summary,
      strengths: row.strengths || [],
      weaknesses: row.weaknesses || [],
      technicalSkills: row.technical_skills || [],
      missingKeywords: row.missing_keywords || [],
      projectFeedback: row.project_feedback || [],
      recommendations: row.recommendations || [],
      isDemo: Boolean(row.is_demo),
      createdAt: row.created_at,
    }));
  }

  return demoListResumes(userId);
}

export async function saveResumeAnalysis(
  userId: string,
  analysis: Omit<ResumeAnalysis, "id" | "userId" | "createdAt">,
  pdfBuffer?: Buffer
): Promise<ResumeAnalysis> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase unavailable");

    let filePath: string | null = null;
    if (pdfBuffer) {
      const safeName = analysis.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
      const targetPath = `${userId}/${Date.now()}_${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from("resumes")
        .upload(targetPath, pdfBuffer, { contentType: "application/pdf", upsert: false });
      if (!uploadErr) {
        filePath = targetPath;
      }
    }

    const { data, error } = await supabase
      .from("resume_analyses")
      .insert({
        user_id: userId,
        file_name: analysis.fileName,
        file_path: filePath,
        ats_score: analysis.atsScore,
        summary: analysis.summary,
        strengths: analysis.strengths,
        weaknesses: analysis.weaknesses,
        technical_skills: analysis.technicalSkills,
        missing_keywords: analysis.missingKeywords,
        project_feedback: analysis.projectFeedback,
        recommendations: analysis.recommendations,
        is_demo: analysis.isDemo,
      })
      .select()
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to save resume analysis");
    return {
      id: data.id,
      userId: data.user_id,
      fileName: data.file_name,
      atsScore: data.ats_score,
      summary: data.summary,
      strengths: data.strengths || [],
      weaknesses: data.weaknesses || [],
      technicalSkills: data.technical_skills || [],
      missingKeywords: data.missing_keywords || [],
      projectFeedback: data.project_feedback || [],
      recommendations: data.recommendations || [],
      isDemo: Boolean(data.is_demo),
      createdAt: data.created_at,
    };
  }

  const saved: ResumeAnalysis = {
    ...analysis,
    id: `res-${crypto.randomUUID()}`,
    userId,
    createdAt: new Date().toISOString(),
  };
  return demoSaveResume(userId, saved);
}

export async function deleteResumeAnalysis(userId: string, resumeId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;
    const { data: row } = await supabase
      .from("resume_analyses")
      .select("file_path")
      .eq("id", resumeId)
      .eq("user_id", userId)
      .maybeSingle();

    if (row?.file_path) {
      await supabase.storage.from("resumes").remove([row.file_path]);
    }
    await supabase
      .from("resume_analyses")
      .delete()
      .eq("id", resumeId)
      .eq("user_id", userId);
    return;
  }
  demoDeleteResume(userId, resumeId);
}

export async function listCareerRoadmaps(userId: string): Promise<CareerRoadmap[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("roadmaps")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10);

    return (data || []).map((row) => ({
      id: row.id,
      userId: row.user_id,
      targetRole: row.target_role,
      durationDays: row.duration_days,
      currentSkills: row.current_skills || [],
      missingSkills: row.missing_skills || [],
      improveSkills: row.improve_skills || [],
      weeks: row.weeks || [],
      completedTasks: row.completed_tasks || [],
      isDemo: Boolean(row.is_demo),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  return demoListRoadmaps(userId);
}

export async function saveCareerRoadmap(
  userId: string,
  roadmap: Omit<CareerRoadmap, "id" | "userId" | "createdAt" | "updatedAt">
): Promise<CareerRoadmap> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase unavailable");
    const { data, error } = await supabase
      .from("roadmaps")
      .insert({
        user_id: userId,
        target_role: roadmap.targetRole,
        duration_days: roadmap.durationDays,
        current_skills: roadmap.currentSkills,
        missing_skills: roadmap.missingSkills,
        improve_skills: roadmap.improveSkills,
        weeks: roadmap.weeks,
        completed_tasks: roadmap.completedTasks,
        is_demo: roadmap.isDemo,
      })
      .select()
      .single();

    if (error || !data) throw new Error(error?.message || "Failed to save roadmap");
    return {
      id: data.id,
      userId: data.user_id,
      targetRole: data.target_role,
      durationDays: data.duration_days,
      currentSkills: data.current_skills || [],
      missingSkills: data.missing_skills || [],
      improveSkills: data.improve_skills || [],
      weeks: data.weeks || [],
      completedTasks: data.completed_tasks || [],
      isDemo: Boolean(data.is_demo),
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  const now = new Date().toISOString();
  const saved: CareerRoadmap = {
    ...roadmap,
    id: `rm-${crypto.randomUUID()}`,
    userId,
    createdAt: now,
    updatedAt: now,
  };
  return demoSaveRoadmap(userId, saved);
}

export async function toggleRoadmapTask(
  userId: string,
  roadmapId: string,
  taskId: string
): Promise<CareerRoadmap | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data: row } = await supabase
      .from("roadmaps")
      .select("*")
      .eq("id", roadmapId)
      .eq("user_id", userId)
      .single();

    if (!row) return null;
    const current: string[] = Array.isArray(row.completed_tasks) ? row.completed_tasks : [];
    const next = current.includes(taskId)
      ? current.filter((t) => t !== taskId)
      : [...current, taskId];

    const { data: updated, error } = await supabase
      .from("roadmaps")
      .update({ completed_tasks: next, updated_at: new Date().toISOString() })
      .eq("id", roadmapId)
      .eq("user_id", userId)
      .select()
      .single();

    if (error || !updated) return null;
    return {
      id: updated.id,
      userId: updated.user_id,
      targetRole: updated.target_role,
      durationDays: updated.duration_days,
      currentSkills: updated.current_skills || [],
      missingSkills: updated.missing_skills || [],
      improveSkills: updated.improve_skills || [],
      weeks: updated.weeks || [],
      completedTasks: updated.completed_tasks || [],
      isDemo: Boolean(updated.is_demo),
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    };
  }

  return demoToggleRoadmapTask(userId, roadmapId, taskId);
}

export async function deleteCareerRoadmap(userId: string, roadmapId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;
    await supabase.from("roadmaps").delete().eq("id", roadmapId).eq("user_id", userId);
    return;
  }
  demoDeleteRoadmap(userId, roadmapId);
}

export async function listChatSessions(userId: string): Promise<ChatSession[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data: sessions } = await supabase
      .from("chat_sessions")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(20);

    if (!sessions || sessions.length === 0) return [];

    const sessionIds = sessions.map((s) => s.id);
    const { data: msgs } = await supabase
      .from("chat_messages")
      .select("*")
      .in("session_id", sessionIds)
      .order("created_at", { ascending: true });

    return sessions.map((s) => ({
      id: s.id,
      userId: s.user_id,
      title: s.title,
      createdAt: s.created_at,
      updatedAt: s.updated_at,
      messages: (msgs || [])
        .filter((m) => m.session_id === s.id)
        .map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          createdAt: m.created_at,
        })),
    }));
  }

  return demoListChats(userId);
}

export async function saveChatExchange(
  userId: string,
  sessionId: string | null,
  title: string,
  userMessage: string,
  assistantReply: string
): Promise<ChatSession> {
  const now = new Date().toISOString();
  const newUserMsg: ChatMessage = {
    id: `msg-${crypto.randomUUID()}`,
    role: "user",
    content: userMessage,
    createdAt: now,
  };
  const newAssistantMsg: ChatMessage = {
    id: `msg-${crypto.randomUUID()}`,
    role: "assistant",
    content: assistantReply,
    createdAt: new Date(Date.now() + 10).toISOString(),
  };

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) throw new Error("Supabase unavailable");

    let activeSessionId = sessionId;
    if (!activeSessionId) {
      const { data: created, error } = await supabase
        .from("chat_sessions")
        .insert({ user_id: userId, title })
        .select()
        .single();
      if (error || !created) throw new Error(error?.message || "Failed to create chat session");
      activeSessionId = created.id;
    } else {
      await supabase
        .from("chat_sessions")
        .update({ updated_at: now })
        .eq("id", activeSessionId)
        .eq("user_id", userId);
    }

    await supabase.from("chat_messages").insert([
      {
        session_id: activeSessionId,
        user_id: userId,
        role: "user",
        content: userMessage,
      },
      {
        session_id: activeSessionId,
        user_id: userId,
        role: "assistant",
        content: assistantReply,
      },
    ]);

    const all = await listChatSessions(userId);
    return (
      all.find((s) => s.id === activeSessionId) || {
        id: activeSessionId!,
        userId,
        title,
        messages: [newUserMsg, newAssistantMsg],
        createdAt: now,
        updatedAt: now,
      }
    );
  }

  const existingList = demoListChats(userId);
  const existing = sessionId ? existingList.find((s) => s.id === sessionId) : undefined;
  const session: ChatSession = existing
    ? {
        ...existing,
        messages: [...existing.messages, newUserMsg, newAssistantMsg],
        updatedAt: now,
      }
    : {
        id: `chat-${crypto.randomUUID()}`,
        userId,
        title,
        messages: [newUserMsg, newAssistantMsg],
        createdAt: now,
        updatedAt: now,
      };

  return demoSaveChatSession(userId, session);
}

export async function removeChatSession(userId: string, sessionId: string): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return;
    await supabase.from("chat_sessions").delete().eq("id", sessionId).eq("user_id", userId);
    return;
  }
  demoDeleteChatSession(userId, sessionId);
}

export async function listSavedInternshipIds(userId: string): Promise<string[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data } = await supabase
      .from("saved_internships")
      .select("internship_id")
      .eq("user_id", userId);
    return (data || []).map((r) => r.internship_id);
  }
  return demoGetSavedInternships(userId);
}

export async function toggleSavedInternshipId(
  userId: string,
  internshipId: string
): Promise<string[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data: existing } = await supabase
      .from("saved_internships")
      .select("id")
      .eq("user_id", userId)
      .eq("internship_id", internshipId)
      .maybeSingle();

    if (existing) {
      await supabase.from("saved_internships").delete().eq("id", existing.id);
    } else {
      await supabase
        .from("saved_internships")
        .insert({ user_id: userId, internship_id: internshipId });
    }
    return listSavedInternshipIds(userId);
  }
  return demoToggleSavedInternship(userId, internshipId);
}

