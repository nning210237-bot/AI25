import Link from "next/link";
export default function HomePage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-3xl rounded-3xl bg-white p-10 shadow-sm border">
        <h1 className="text-4xl font-bold text-teach-700">TeachFlow AI</h1>
        <p className="mt-4 text-slate-600 leading-8">Step3-003 已加入 OpenAI 生成與 AI Voice Simulation 第一版。</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/teacher/builder" className="rounded-xl bg-teach-700 px-5 py-3 text-white">AI Builder</Link>
          <Link href="/voice-simulation" className="rounded-xl bg-teach-50 px-5 py-3 text-teach-700">Voice Simulation</Link>
          <Link href="/dashboard" className="rounded-xl bg-slate-100 px-5 py-3 text-slate-700">Dashboard</Link>
        </div>
      </div>
    </main>
  );
}
