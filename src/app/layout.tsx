import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OPPORTUNITYAI — Your Future. Reimagined by AI.",
  description:
    "Discover opportunities. Understand your potential. Build the career you deserve with AI Resume Analysis, Smart Internship Matching, Skill Gap Roadmaps, and a Personal Career Mentor.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#060608] text-[#F8F8FA] antialiased">
        {children}
      </body>
    </html>
  );
}

