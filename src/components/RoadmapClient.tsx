"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  History,
  Loader2,
  Map,
  Sparkles,
  Trash2,
} from "lucide-react";
import { TARGET_ROLES } from "@/lib/career-roles";
import type { CareerRoadmap } from "@/types";

interface RoadmapClientProps {
  initialRoadmaps: CareerRoadmap[];
  defaultRole: string;
  userSkills: string[];
}

export function RoadmapClient({
  initialRoadmaps,
  defaultRole,
  userSkills,
}: RoadmapClientProps) {
  const [roadmaps, setRoadmaps] = useState<CareerRoadmap[]>(initialRoadmaps);
  const [active, setActive] = useState<CareerRoadmap | null>(initialRoadmaps[0] || null);
  const [targetRole, setTargetRole] = useState(defaultRole || "GenAI Engineer");
  const [durationDays, setDurationDays] = useState<30 | 60 | 90>(30);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetRole, durationDays }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to generate roadmap.");
        return;
      }
      const created = data.roadmap as CareerRoadmap;
      setRoadmaps((prev) => [created, ...prev]);
      setActive(created);
    } catch {
      setError("Network error while generating roadmap.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleToggleTask(taskId: string) {
    if (!active) return;
    setError(null);
    const previousActive = active;
    const previousRoadmaps = roadmaps;

    const alreadyDone = active.completedTasks.includes(taskId);
    const optimisticCompleted = alreadyDone
      ? active.completedTasks.filter((id) => id !== taskId)
      : [...active.completedTasks, taskId];
    const optimistic = { ...active, completedTasks: optimisticCompleted };
    setActive(optimistic);
    setRoadmaps((prev) => prev.map((r) => (r.id === active.id ? optimistic : r)));

    try {
      const res = await fetch("/api/roadmap", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roadmapId: active.id, taskId }),
      });
      if (!res.ok) {
        setActive(previousActive);
        setRoadmaps(previousRoadmaps);
        setError("Could not update task progress.");
        return;
      }
      const data = await res.json();
      if (data.roadmap) {
        setActive(data.roadmap);
        setRoadmaps((prev) => prev.map((r) => (r.id === active.id ? data.roadmap : r)));
      }
    } catch {
      setActive(previousActive);
      setRoadmaps(previousRoadmaps);
      setError("Network error while saving task progress.");
    }
  }

  async function handleDeleteRoadmap(id: string) {
    const previous = roadmaps;
    const nextList = roadmaps.filter((r) => r.id !== id);
    setRoadmaps(nextList);
    if (active?.id === id) {
      setActive(nextList[0] || null);
    }
    try {
      const res = await fetch(`/api/roadmap?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setRoadmaps(previous);
        setError("Could not delete roadmap.");
      }
    } catch {
      setRoadmaps(previous);
      setError("Network error while deleting roadmap.");
    }
  }

  const totalTasks = active
    ? active.weeks.reduce((sum, w) => sum + w.tasks.length, 0)
    : 0;
  const doneCount = active ? active.completedTasks.length : 0;
  const pct = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Config & Saved Sidebar */}
      <div className="space-y-6 lg:col-span-4">
        <div className="rounded-3xl border border-[#22222C] bg-[#0B0B0F] p-6">
          <h2 className="font-display text-lg font-bold text-white">Generate Career Roadmap</h2>
          <p className="mt-1 text-xs text-[#9898A6]">
            Compares your {userSkills.length} detected skills against industry expectations.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">
                Target Career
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

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">
                Roadmap Horizon
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([30, 60, 90] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDurationDays(days)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition-colors ${
                      durationDays === days
                        ? "border-[#FF2E88] bg-[#FF2E88] text-white"
                        : "border-[#262632] bg-[#060608] text-[#9898A6] hover:text-white"
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#FF2E88] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-all hover:bg-[#FF5CA8] disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Building Roadmap…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate {durationDays}-Day Plan
              </>
            )}
          </button>
        </div>

        {/* Saved Roadmaps */}
        <div className="rounded-3xl border border-[#22222C] bg-[#0B0B0F] p-6">
          <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-[#9898A6]">
            <History className="h-3.5 w-3.5 text-[#FF2E88]" />
            Saved Roadmaps ({roadmaps.length})
          </div>
          <div className="mt-4 space-y-2.5">
            {roadmaps.length === 0 ? (
              <p className="text-xs text-[#7D7D8C]">Generate your first roadmap above.</p>
            ) : (
              roadmaps.map((rm) => (
                <div
                  key={rm.id}
                  className={`flex items-center gap-2 rounded-2xl border px-4 py-3 transition-colors ${
                    active?.id === rm.id
                      ? "border-[#FF2E88] bg-[#160F15]"
                      : "border-[#1F1F28] bg-[#060608] hover:border-[#323242]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActive(rm)}
                    className="flex min-w-0 flex-1 items-center justify-between text-left"
                  >
                    <div>
                      <div className="text-xs font-semibold text-white">{rm.targetRole}</div>
                      <div className="mt-0.5 text-[11px] text-[#9898A6]">
                        {rm.durationDays} Days · {rm.weeks.length} Weeks
                      </div>
                    </div>
                    <span className="font-mono-tech text-xs text-[#FF5CA8]">
                      {rm.completedTasks.length} done
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRoadmap(rm.id)}
                    className="shrink-0 text-[#6F6F7D] transition-colors hover:text-red-400"
                    aria-label={`Delete ${rm.targetRole} roadmap`}
                    title="Delete roadmap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Main Skill Gap + Weekly Plan Column */}
      <div className="lg:col-span-8">
        {!active ? (
          <div className="flex min-h-[440px] flex-col items-center justify-center rounded-3xl border border-dashed border-[#242430] bg-[#0B0B0F] p-10 text-center">
            <Map className="h-10 w-10 text-[#FF2E88]" />
            <h3 className="mt-4 font-display text-xl font-bold text-white">
              Build Your Skill Gap &amp; Learning Roadmap
            </h3>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#9898A6]">
              Choose a target AI or Data role and a 30, 60, or 90-day horizon to get prioritized
              skill gaps, weekly practical assignments, and live progress tracking.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Progress Header */}
            <div className="rounded-3xl border border-[#22222C] bg-[#0B0B0F] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="rounded-full border border-[#2E2029] bg-[#150E14] px-3 py-1 text-[11px] font-mono-tech text-[#FF5CA8]">
                    {active.isDemo ? "Demo Plan" : "Gemini AI Personalized"} · {active.durationDays}{" "}
                    Days
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-bold text-white">
                    {active.targetRole} Roadmap
                  </h2>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl font-extrabold text-[#FF2E88]">{pct}%</div>
                  <div className="text-xs text-[#9898A6]">
                    {doneCount} / {totalTasks} tasks completed
                  </div>
                </div>
              </div>

              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#191922]">
                <div
                  className="h-full rounded-full bg-[#FF2E88] transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>

              {/* Current Skills */}
              <div className="mt-6">
                <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#9898A6]">
                  Your Current Baseline Skills
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {active.currentSkills.map((sk) => (
                    <span
                      key={sk}
                      className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Skill Gap Matrix */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
                <h3 className="font-display text-lg font-bold text-white">Missing Skills</h3>
                <div className="mt-4 space-y-3">
                  {active.missingSkills.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[#1E1E28] bg-[#060608] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white">{item.skill}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono-tech uppercase ${
                            item.priority === "High"
                              ? "bg-[#FF2E88]/20 text-[#FF5CA8]"
                              : "bg-[#1A1A22] text-[#B6B6C4]"
                          }`}
                        >
                          {item.priority}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#9898A6]">{item.reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6">
                <h3 className="font-display text-lg font-bold text-white">Skills to Improve</h3>
                <div className="mt-4 space-y-3">
                  {active.improveSkills.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-[#1E1E28] bg-[#060608] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-white">{item.skill}</span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-mono-tech uppercase text-white">
                          {item.priority}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#9898A6]">{item.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Weekly Sprint Breakdown */}
            <div className="space-y-4">
              {active.weeks.map((week) => (
                <div
                  key={week.weekNumber}
                  className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-xs font-semibold uppercase tracking-widest text-[#FF2E88]">
                      WEEK {String(week.weekNumber).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-white">
                    {week.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#C6C6D4]">
                    <strong className="text-white">Goal:</strong> {week.weeklyGoal}
                  </p>

                  {/* Topics */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {week.topics.map((t, idx) => (
                      <span
                        key={idx}
                        className="rounded-full border border-[#242430] bg-[#060608] px-3 py-1 text-xs text-[#B6B6C4]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {/* Practical Assignment */}
                  <div className="mt-4 rounded-2xl border border-[#2B1E27] bg-[#110B0F] p-4">
                    <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#FF5CA8]">
                      Practical Assignment
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#E2E2EC]">
                      {week.practicalAssignment}
                    </p>
                  </div>

                  {/* Interactive Tasks */}
                  <div className="mt-4 space-y-2">
                    {week.tasks.map((task) => {
                      const checked = active.completedTasks.includes(task.id);
                      return (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => handleToggleTask(task.id)}
                          className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                            checked
                              ? "border-[#FF2E88]/40 bg-[#FF2E88]/10 text-white"
                              : "border-[#1E1E28] bg-[#060608] text-[#C6C6D4] hover:border-[#343444]"
                          }`}
                        >
                          {checked ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FF2E88]" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-[#6F6F7D]" />
                          )}
                          <span className={`flex-1 ${checked ? "line-through opacity-75" : ""}`}>
                            {task.title}
                          </span>
                          <span className="rounded-full border border-[#262632] px-2 py-0.5 text-[10px] font-mono-tech text-[#9898A6]">
                            {task.type}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Resources */}
                  {week.resources.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-3 border-t border-[#1A1A23] pt-3">
                      {week.resources.map((res, idx) => (
                        <a
                          key={idx}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-[#F3A8C8] hover:text-[#FF2E88] hover:underline"
                        >
                          {res.title} ({res.type})
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

