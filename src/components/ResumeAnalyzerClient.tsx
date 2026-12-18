"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  FileText,
  History,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { TARGET_ROLES } from "@/lib/career-roles";
import type { ResumeAnalysis } from "@/types";

interface ResumeAnalyzerClientProps {
  initialAnalyses: ResumeAnalysis[];
  defaultTargetRole: string;
  currentProfileSkills: string[];
}

export function ResumeAnalyzerClient({
  initialAnalyses,
  defaultTargetRole,
  currentProfileSkills,
}: ResumeAnalyzerClientProps) {
  const router = useRouter();
  const [analyses, setAnalyses] = useState<ResumeAnalysis[]>(initialAnalyses);
  const [selected, setSelected] = useState<ResumeAnalysis | null>(initialAnalyses[0] || null);
  const [targetRole, setTargetRole] = useState(defaultTargetRole || "GenAI Engineer");
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [syncingSkills, setSyncingSkills] = useState(false);
  const [skillsSynced, setSkillsSynced] = useState(false);
  const [profileSkills, setProfileSkills] = useState<string[]>(currentProfileSkills);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  function handleFilePick(picked: File | null) {
    if (!picked) return;
    if (picked.type !== "application/pdf" && !picked.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file (.pdf).");
      return;
    }
    if (picked.size > 6 * 1024 * 1024) {
      setError("Maximum allowed PDF size is 6MB.");
      return;
    }
    setError(null);
    setFile(picked);
  }

  async function handleAnalyze() {
    if (!file) {
      setError("Select or drop a PDF resume first.");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("targetRole", targetRole);

      const res = await fetch("/api/resume/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Resume analysis failed.");
        return;
      }

      const next = data.analysis as ResumeAnalysis;
      setAnalyses((prev) => [next, ...prev]);
      setSelected(next);
      setSkillsSynced(false);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      setError("Network error while analyzing resume.");
    } finally {
      setLoading(false);
    }
  }

  function clearSelectedFile(e: React.MouseEvent) {
    e.stopPropagation();
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleDeleteAnalysis(id: string) {
    const previous = analyses;
    const nextList = analyses.filter((a) => a.id !== id);
    setAnalyses(nextList);
    if (selected?.id === id) {
      setSelected(nextList[0] || null);
    }
    try {
      const res = await fetch(`/api/resume/analyze?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setAnalyses(previous);
        setError("Could not delete resume analysis.");
      }
    } catch {
      setAnalyses(previous);
      setError("Network error while deleting analysis.");
    }
  }

  async function handleSyncSkillsToProfile() {
    if (!selected || selected.technicalSkills.length === 0 || syncingSkills) return;
    setSyncingSkills(true);
    setError(null);
    try {
      const merged = Array.from(new Set([...profileSkills, ...selected.technicalSkills]));
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skills: merged }),
      });
      if (!res.ok) {
        setError("Failed to sync skills to profile.");
        return;
      }
      setProfileSkills(merged);
      setSkillsSynced(true);
      router.refresh();
    } catch {
      setError("Network error while syncing skills.");
    } finally {
      setSyncingSkills(false);
    }
  }

  const score = selected?.atsScore ?? 0;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left Upload & History Column */}
      <div className="space-y-6 lg:col-span-4">
        <div className="rounded-3xl border border-[#22222C] bg-[#0B0B0F] p-6">
          <h2 className="font-display text-lg font-bold text-white">Upload PDF Resume</h2>
          <p className="mt-1 text-xs text-[#9898A6]">
            Benchmarked against your target internship role using Gemini AI.
          </p>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">
              Target Role Benchmark
            </label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-[#262632] bg-[#060608] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#FF2E88]"
            >
              {TARGET_ROLES.map((r) => (
                <option key={r.role} value={r.role}>
                  {r.role}
                </option>
              ))}
            </select>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFilePick(e.dataTransfer.files?.[0] || null);
            }}
            onClick={() => inputRef.current?.click()}
            className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center transition-colors ${
              dragActive
                ? "border-[#FF2E88] bg-[#FF2E88]/10"
                : "border-[#2D2D3B] bg-[#060608] hover:border-[#FF2E88]/60"
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => handleFilePick(e.target.files?.[0] || null)}
            />
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#2A2A36] bg-[#121218] text-[#FF2E88]">
              <Upload className="h-5 w-5" />
            </div>
            {file ? (
              <div className="mt-3 flex flex-col items-center">
                <div className="text-xs font-semibold text-white">{file.name}</div>
                <div className="mt-0.5 text-[11px] text-[#9898A6]">
                  {(file.size / 1024).toFixed(1)} KB · Ready to scan
                </div>
                <button
                  type="button"
                  onClick={clearSelectedFile}
                  className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#2A2A36] bg-[#121218] px-2.5 py-1 text-[10px] text-[#D2D2DC] hover:border-[#FF2E88] hover:text-white"
                >
                  <X className="h-3 w-3" />
                  Clear file
                </button>
              </div>
            ) : (
              <div className="mt-3">
                <div className="text-xs font-semibold text-white">
                  Drop PDF here or click to browse
                </div>
                <div className="mt-1 text-[11px] text-[#9898A6]">PDF only · Up to 6MB</div>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || !file}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#FF2E88] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-all hover:bg-[#FF5CA8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Resume…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyze With AI
              </>
            )}
          </button>
        </div>

        {/* Past Analyses */}
        <div className="rounded-3xl border border-[#22222C] bg-[#0B0B0F] p-6">
          <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[#9898A6]">
            <History className="h-3.5 w-3.5 text-[#FF2E88]" />
            Evaluation History ({analyses.length})
          </div>
          <div className="mt-4 space-y-2.5">
            {analyses.length === 0 ? (
              <p className="text-xs text-[#7D7D8C]">No saved reports yet.</p>
            ) : (
              analyses.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-2 rounded-2xl border px-4 py-3 transition-colors ${
                    selected?.id === item.id
                      ? "border-[#FF2E88] bg-[#160F15]"
                      : "border-[#1F1F28] bg-[#060608] hover:border-[#323242]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(item);
                      setSkillsSynced(false);
                    }}
                    className="flex min-w-0 flex-1 items-center justify-between text-left"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="truncate text-xs font-semibold text-white">
                        {item.fileName}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#9898A6]">
                        {new Date(item.createdAt).toLocaleDateString()}
                        {item.isDemo ? " · Demo" : " · Gemini"}
                      </div>
                    </div>
                    <span className="font-display text-base font-extrabold text-[#FF2E88]">
                      {item.atsScore}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAnalysis(item.id)}
                    className="shrink-0 text-[#6F6F7D] transition-colors hover:text-red-400"
                    aria-label={`Delete ${item.fileName}`}
                    title="Delete report"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right Report Column */}
      <div className="lg:col-span-8">
        {!selected ? (
          <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#242430] bg-[#0B0B0F] p-10 text-center">
            <FileText className="h-10 w-10 text-[#FF2E88]" />
            <h3 className="mt-4 font-display text-xl font-bold text-white">
              Upload Your PDF Resume to Begin
            </h3>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#9898A6]">
              Get an instant ATS-style readiness score, extracted skills, missing keywords, project
              depth critique, and prioritized recommendations.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Score Hero Card */}
            <div className="rounded-3xl border border-[#22222C] bg-[#0B0B0F] p-6 sm:p-8">
              <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                {/* Circular Score Ring */}
                <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
                  <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128">
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke="#1D1D26"
                      strokeWidth="10"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r={radius}
                      fill="none"
                      stroke="#FF2E88"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="font-display text-3xl font-extrabold text-white">
                      {selected.atsScore}
                    </div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#9898A6]">
                      ATS SCORE
                    </div>
                  </div>
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#2E2029] bg-[#150E14] px-3 py-1 text-[11px] font-mono-tech text-[#FF5CA8]">
                      {selected.isDemo ? "Demo Heuristic Analysis" : "Gemini AI Analysis"}
                    </span>
                    <span className="text-xs text-[#9898A6]">{selected.fileName}</span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-bold text-white">
                    Resume Diagnostic Report
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#B6B6C4]">{selected.summary}</p>
                </div>
              </div>
            </div>

            {/* Detected Skills & Missing Keywords */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-mono-tech uppercase tracking-wider text-[#9898A6]">
                    Detected Technical Skills
                  </div>
                  {selected.technicalSkills.length > 0 && (
                    <button
                      type="button"
                      disabled={syncingSkills || skillsSynced}
                      onClick={handleSyncSkillsToProfile}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#2C2029] bg-[#140E13] px-3 py-1 text-[11px] font-semibold text-[#FF5CA8] transition-colors hover:border-[#FF2E88] hover:text-white disabled:opacity-70"
                    >
                      {syncingSkills ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : skillsSynced ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : null}
                      {skillsSynced ? "Synced to Profile" : "Sync to Profile"}
                    </button>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {selected.technicalSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
                <div className="text-xs font-mono-tech uppercase tracking-wider text-[#FF5CA8]">
                  Missing High-Value Keywords
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {selected.missingKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full border border-[#FF2E88]/35 bg-[#FF2E88]/10 px-3 py-1 text-xs font-medium text-[#F3A8C8]"
                    >
                      + {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  Key Strengths
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#C6C6D4]">
                  {selected.strengths.map((s, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
                <h3 className="flex items-center gap-2 font-display text-lg font-bold text-white">
                  <AlertTriangle className="h-4 w-4 text-[#FF2E88]" />
                  Weaknesses to Fix
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm text-[#C6C6D4]">
                  {selected.weaknesses.map((w, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF2E88]" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Project Feedback */}
            <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
              <h3 className="font-display text-lg font-bold text-white">
                Project Descriptions Critique
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {selected.projectFeedback.map((pf, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-[#1E1E28] bg-[#060608] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-semibold text-white">{pf.projectTitle}</div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono-tech ${
                          pf.rating === "Strong"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : pf.rating === "Good"
                              ? "bg-white/10 text-white"
                              : "bg-[#FF2E88]/15 text-[#FF5CA8]"
                        }`}
                      >
                        {pf.rating}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#9898A6]">{pf.feedback}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Actionable Recommendations */}
            <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
              <h3 className="font-display text-lg font-bold text-white">
                Prioritized Improvement Plan
              </h3>
              <div className="mt-4 space-y-3">
                {selected.recommendations.map((rec, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-1.5 rounded-2xl border border-[#1E1E28] bg-[#060608] p-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{rec.title}</div>
                      <p className="mt-1 text-xs leading-relaxed text-[#A3A3B2]">{rec.action}</p>
                    </div>
                    <span
                      className={`shrink-0 self-start rounded-full px-3 py-1 text-[10px] font-mono-tech uppercase tracking-wider ${
                        rec.priority === "High"
                          ? "bg-[#FF2E88]/20 text-[#FF5CA8]"
                          : "bg-[#1A1A22] text-[#C6C6D4]"
                      }`}
                    >
                      {rec.priority} Priority
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

