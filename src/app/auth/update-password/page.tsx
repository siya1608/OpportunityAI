// Password-update page — only reachable after clicking a valid reset link
import { redirect } from "next/navigation";
import { UpdatePasswordClient } from "@/components/UpdatePasswordClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getAuthenticatedProfile } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function UpdatePasswordPage() {
  if (!isSupabaseConfigured()) {
    redirect("/auth");
  }
  const profile = await getAuthenticatedProfile();

  return (
    <div className="flex min-h-screen flex-col bg-[#060608]">
      <Navbar initialUser={profile} />
      <main className="flex flex-1 flex-col justify-center px-4 py-14 sm:px-6 lg:px-8 bg-editorial-grid">
        <UpdatePasswordClient />
      </main>
      <Footer />
    </div>
  );
}

