"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Plus, Save, X } from "lucide-react";
import { COMMON_STUDENT_SKILLS, TARGET_ROLES } from "@/lib/career-roles";
import type { StudentProfile } from "@/types";

export function ProfileForm({ initialProfile }: { initialProfile: StudentProfile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [college, setCollege] = useState(initialProfile.college);
  const [degree, setDegree] = useState(initialProfile.degree);
  const [graduationYear, setGraduationYear] = useState(initialProfile.graduationYear);
  const [targetRole, setTargetRole] = useState(initialProfile.targetRole || "GenAI Engineer");
  const [experienceLevel, setExperienceLevel] = useState(
    initialProfile.experienceLevel || "Student / Beginner"
  );
  const [locationPref, setLocationPref] = useState(
    initialProfile.locationPref || "Remote / Hybrid"
  );
  const [bio, setBio] = useState(initialProfile.bio);
  const [careerInterests, setCareerInterests] = useState(initialProfile.careerInterests || "");
  const [skills, setSkills] = useState<string[]>(initialProfile.skills || []);
  const [customSkill, setCustomSkill] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  function addCustomSkill() {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setCustomSkill("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedBanner(false);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          college,
          degree,
          graduationYear,
          targetRole,
          experienceLevel,
          locationPref,
          bio,
          skills,
          careerInterests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update profile.");
        return;
      }
      setSavedBanner(true);
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {error}
        </div>
      )}
      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          <Check className="h-4 w-4" />
          Profile saved! Your internship matches, roadmaps, and AI Mentor now use these details.
        </div>
      )}

      <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-white">Identity &amp; Academics</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">
              University / College
            </label>
            <input
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="e.g. Stanford University / NIT"
              className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">
              Degree &amp; Major
            </label>
            <input
              type="text"
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              placeholder="B.Tech Computer Science"
              className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">
              Graduation Year
            </label>
            <input
              type="text"
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              placeholder="2027"
              className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
            />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-white">Career Direction</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">Target Role</label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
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
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
            >
              <option value="Student / Beginner">Student / Beginner</option>
              <option value="Intermediate (2 Projects)">Intermediate (2+ Projects)</option>
              <option value="Prior Internship">Prior Internship Experience</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">
              Work Preference
            </label>
            <select
              value={locationPref}
              onChange={(e) => setLocationPref(e.target.value)}
              className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
            >
              <option value="Remote / Hybrid">Remote / Hybrid</option>
              <option value="Online">Online / Remote Only</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Offline">On-site / Offline</option>
            </select>
          </div>
        </div>

        <div className="mt-5">
          <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">
            Short Career Bio &amp; Interests
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your technical focus, favorite projects, or internship goals..."
            className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
          />
        </div>
        <div className="mt-5">
          <label className="mb-1.5 block text-xs font-medium text-[#D2D2DC]">
            Career Interests
          </label>
          <textarea
            rows={2}
            value={careerInterests}
            onChange={(e) => setCareerInterests(e.target.value)}
            placeholder="e.g. GenAI, NLP, Computer Vision, Cloud Infrastructure, Cybersecurity..."
            className="w-full rounded-xl border border-[#262632] bg-[#060608] px-4 py-3 text-sm text-white outline-none focus:border-[#FF2E88]"
          />
        </div>
      </div>

      <div className="rounded-3xl border border-[#20202A] bg-[#0B0B0F] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-white">Your Skill Stack</h2>
            <p className="mt-1 text-xs text-[#9898A6]">
              Selected skills power internship match percentages and roadmap gap detection.
            </p>
          </div>
          <span className="rounded-full border border-[#2C2029] bg-[#140E13] px-3 py-1 text-xs font-mono-tech text-[#FF5CA8]">
            {skills.length} Selected
          </span>
        </div>

        {/* Selected Pills */}
        {skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2E88] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#FF5CA8]"
              >
                {skill}
                <X className="h-3 w-3" />
              </button>
            ))}
          </div>
        )}

        {/* Add Custom Skill */}
        <div className="mt-5 flex gap-2">
          <input
            type="text"
            value={customSkill}
            onChange={(e) => setCustomSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustomSkill();
              }
            }}
            placeholder="Add custom skill (e.g. LangGraph, Kubernetes, Rust)..."
            className="flex-1 rounded-xl border border-[#262632] bg-[#060608] px-4 py-2.5 text-sm text-white outline-none focus:border-[#FF2E88]"
          />
          <button
            type="button"
            onClick={addCustomSkill}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2C2C38] bg-[#13131A] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#FF2E88]"
          >
            <Plus className="h-4 w-4 text-[#FF2E88]" />
            Add
          </button>
        </div>

        {/* Suggested Tags */}
        <div className="mt-5">
          <div className="mb-2 text-[11px] font-mono-tech uppercase tracking-wider text-[#9898A6]">
            Quick Toggle Popular Skills
          </div>
          <div className="flex flex-wrap gap-2">
            {COMMON_STUDENT_SKILLS.filter((s) => !skills.includes(s)).map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className="rounded-full border border-[#262632] bg-[#060608] px-3 py-1.5 text-xs text-[#C7C7D4] transition-colors hover:border-[#FF2E88] hover:text-white"
              >
                + {skill}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF2E88] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition-all hover:bg-[#FF5CA8] hover:shadow-[0_0_24px_rgba(255,46,136,0.4)] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Profile
        </button>
      </div>
    </form>
  );
}

