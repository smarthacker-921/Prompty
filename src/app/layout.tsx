import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prompty — Weak-to-Strong AI Prompt Architect",
  description:
    "Transform short, weak prompts into structured, advanced prompts with Role, Context, Task, Audience, Format, and Constraints across Website Dev, Coding, Video Gen, Image Gen, and more.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#07090f] text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-100">
        {children}
      </body>
    </html>
  );
}
