import Link from "next/link";

const nav = [
  ["Dashboard","/dashboard"],["AI Builder","/teacher/builder"],["Voice Simulation","/voice-simulation"],
  ["Prompt Center","/prompt-center"],["案例庫","/case-library"],["QR課程","/courses"],["分析","/analytics"],
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-[280px_1fr]">
      <aside className="bg-gradient-to-b from-teach-700 to-teach-900 text-white p-6">
        <h1 className="text-2xl font-bold">TeachFlow AI</h1>
        <p className="text-sm opacity-80 mt-2 mb-6">Step3-003 OpenAI + Voice</p>
        <nav className="space-y-2">
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className="block rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm hover:bg-white hover:text-teach-700">{label}</Link>
          ))}
        </nav>
      </aside>
      <main className="p-6 md:p-8">{children}</main>
    </div>
  );
}
