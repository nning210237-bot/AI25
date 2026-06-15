"use client";

import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Card } from "@/components/Card";
import { AI_ROLES, ASSESSMENT_MODES, LEVELS, TOPICS } from "@/lib/constants";
import { useEffect, useMemo, useState } from "react";

type Prompt = { id: string; category: string; title: string; content: string };
type Question = { id?: string; type: string; stem: string; answer: string; explanation: string };
type CaseDraft = {
  id: string; title: string; topic: string; level: "UGY" | "PGY"; mode: string; promptId?: string; content: string;
  roleSetting?: string; aiRole?: string; voiceGender?: "male" | "female"; openingLine?: string;
  rubric?: string; epaAnchor?: string; ilpTemplate?: string; questions?: Question[];
  status?: "draft" | "published"; createdAt?: number; updatedAt?: number; publishedAt?: number;
};

export default function TeacherBuilderPage() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [title, setTitle] = useState("成人吞嚥評估-OSCE教案01");
  const [topic, setTopic] = useState("成人吞嚥評估");
  const [level, setLevel] = useState<"UGY" | "PGY">("PGY");
  const [mode, setMode] = useState("OSCE");
  const [promptId, setPromptId] = useState("");
  const [teacherNeed, setTeacherNeed] = useState("");
  const [draft, setDraft] = useState<CaseDraft | null>(null);
  const [loading, setLoading] = useState("");
  const [message, setMessage] = useState("");

  const selectedPrompt = useMemo(() => prompts.find((item) => item.id === promptId), [prompts, promptId]);

  async function loadPrompts() {
    await fetch("/api/seed");
    const res = await fetch("/api/prompts");
    const data = await res.json();
    setPrompts(data.prompts || []);
    if (!promptId && data.prompts?.[0]) setPromptId(data.prompts[0].id);
  }

  useEffect(() => { loadPrompts(); }, []);

  async function generateCase() {
    setLoading("case"); setMessage("");
    const res = await fetch("/api/builder/generate-case", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, topic, level, mode, promptId, teacherNeed }),
    });
    const data = await res.json();
    setDraft(data.case); setLoading("");
    setMessage(data.source === "openai" ? "OpenAI案例已生成。" : "已使用fallback案例。若要真正AI生成，請設定OPENAI_API_KEY。");
  }

  async function generateQuestions() {
    if (!draft) return;
    setLoading("questions");
    const res = await fetch("/api/builder/generate-questions", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft),
    });
    const data = await res.json();
    setDraft({ ...draft, questions: data.questions || [] });
    setLoading("");
    setMessage(data.source === "openai" ? "OpenAI題目已生成。" : "已使用fallback題目。");
  }

  async function saveDraft() {
    if (!draft) return;
    setLoading("save");
    const res = await fetch("/api/builder/save-draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
    const data = await res.json();
    setDraft(data.case); setLoading(""); setMessage("已儲存草稿。");
  }

  async function publishDraft() {
    if (!draft) return;
    setLoading("publish");
    const res = await fetch("/api/builder/publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
    const data = await res.json();
    setDraft(data.case); setLoading(""); setMessage("已發布。學員端讀取Published版本，與教師草稿同源。");
  }

  function updateQuestion(index: number, patch: Partial<Question>) {
    if (!draft) return;
    const questions = [...(draft.questions || [])];
    questions[index] = { ...questions[index], ...patch };
    setDraft({ ...draft, questions });
  }

  function addQuestion() {
    if (!draft) return;
    setDraft({ ...draft, questions: [...(draft.questions || []), { type: "short", stem: "新題目", answer: "", explanation: "" }] });
  }

  function removeQuestion(index: number) {
    if (!draft) return;
    const questions = [...(draft.questions || [])];
    questions.splice(index, 1);
    setDraft({ ...draft, questions });
  }

  return (
    <AppShell>
      <PageHeader title="AI Builder" description="Step3-003：OpenAI生成案例與題目，並預留AI語音病人資料欄位。" />
      <div className="grid gap-4 xl:grid-cols-[420px_1fr]">
        <div className="space-y-4">
          <Card title="教案設定">
            <label className="text-sm font-bold">教案名稱</label>
            <input className="w-full border rounded-xl p-2 mt-1 mb-3" value={title} onChange={(e) => setTitle(e.target.value)} />
            <label className="text-sm font-bold">主題</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={topic} onChange={(e) => setTopic(e.target.value)}>{TOPICS.map((item) => <option key={item}>{item}</option>)}</select>
            <label className="text-sm font-bold">程度</label>
            <div className="grid grid-cols-2 gap-2 mt-1 mb-3">{LEVELS.map((item) => <button key={item} onClick={() => setLevel(item)} className={`rounded-xl border p-2 ${level === item ? "bg-teach-700 text-white" : "bg-white"}`}>{item}</button>)}</div>
            <label className="text-sm font-bold">評核模式</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={mode} onChange={(e) => setMode(e.target.value)}>{ASSESSMENT_MODES.map((item) => <option key={item}>{item}</option>)}</select>
            <label className="text-sm font-bold">Prompt</label>
            <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={promptId} onChange={(e) => setPromptId(e.target.value)}>{prompts.map((item) => <option key={item.id} value={item.id}>{item.category}｜{item.title}</option>)}</select>
            {selectedPrompt ? <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 leading-6">{selectedPrompt.content}</p> : null}
            <label className="text-sm font-bold mt-3">教師補充需求</label>
            <textarea className="w-full border rounded-xl p-2 mt-1 min-h-28" value={teacherNeed} onChange={(e) => setTeacherNeed(e.target.value)} />
            <div className="flex flex-wrap gap-2 mt-4">
              <button disabled={loading === "case"} onClick={generateCase} className="rounded-xl bg-teach-700 text-white px-4 py-2 disabled:opacity-50">{loading === "case" ? "生成中..." : "AI生成案例"}</button>
              <button disabled={!draft || loading === "questions"} onClick={generateQuestions} className="rounded-xl bg-teach-50 text-teach-700 px-4 py-2 disabled:opacity-50">{loading === "questions" ? "生成中..." : "AI生成題目"}</button>
              <button disabled={!draft || loading === "save"} onClick={saveDraft} className="rounded-xl bg-slate-100 text-slate-700 px-4 py-2 disabled:opacity-50">儲存草稿</button>
              <button disabled={!draft || loading === "publish"} onClick={publishDraft} className="rounded-xl bg-emerald-600 text-white px-4 py-2 disabled:opacity-50">發布</button>
            </div>
            {message ? <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{message}</p> : null}
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="Case Editor">
            {draft ? (
              <div className="space-y-3">
                <label className="text-sm font-bold">案例名稱</label>
                <input className="w-full border rounded-xl p-2" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                <label className="text-sm font-bold">案例內容</label>
                <textarea className="w-full border rounded-xl p-3 min-h-72 leading-7" value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} />
                <div className="grid gap-3 md:grid-cols-3">
                  <div><label className="text-sm font-bold">AI角色</label><select className="w-full border rounded-xl p-2" value={draft.aiRole || "AI病人"} onChange={(e) => setDraft({ ...draft, aiRole: e.target.value })}>{AI_ROLES.map(r => <option key={r}>{r}</option>)}</select></div>
                  <div><label className="text-sm font-bold">Voice</label><select className="w-full border rounded-xl p-2" value={draft.voiceGender || "female"} onChange={(e) => setDraft({ ...draft, voiceGender: e.target.value as "male" | "female" })}><option value="female">female</option><option value="male">male</option></select></div>
                  <div><label className="text-sm font-bold">狀態</label><div className="rounded-xl border p-2">{draft.status || "draft"}</div></div>
                </div>
                <label className="text-sm font-bold">Opening Line</label>
                <textarea className="w-full border rounded-xl p-2 min-h-20" value={draft.openingLine || ""} onChange={(e) => setDraft({ ...draft, openingLine: e.target.value })} />
                <label className="text-sm font-bold">AI角色設定</label>
                <textarea className="w-full border rounded-xl p-2 min-h-24" value={draft.roleSetting || ""} onChange={(e) => setDraft({ ...draft, roleSetting: e.target.value })} />
                <label className="text-sm font-bold">Rubric</label>
                <textarea className="w-full border rounded-xl p-2 min-h-24" value={draft.rubric || ""} onChange={(e) => setDraft({ ...draft, rubric: e.target.value })} />
                <label className="text-sm font-bold">EPA Anchor</label>
                <textarea className="w-full border rounded-xl p-2 min-h-24" value={draft.epaAnchor || ""} onChange={(e) => setDraft({ ...draft, epaAnchor: e.target.value })} />
                <label className="text-sm font-bold">ILP Template</label>
                <textarea className="w-full border rounded-xl p-2 min-h-24" value={draft.ilpTemplate || ""} onChange={(e) => setDraft({ ...draft, ilpTemplate: e.target.value })} />
              </div>
            ) : <p className="text-slate-500">請先按「AI生成案例」。</p>}
          </Card>

          <Card title="Question Editor">
            {draft ? (
              <div>
                <button onClick={addQuestion} className="mb-3 rounded-xl bg-teach-50 text-teach-700 px-4 py-2">新增題目</button>
                <div className="space-y-4">
                  {(draft.questions || []).map((q, index) => (
                    <div key={q.id || index} className="rounded-2xl border p-4">
                      <div className="flex justify-between gap-2"><h4 className="font-bold">Q{index + 1}</h4><button onClick={() => removeQuestion(index)} className="text-sm text-red-600">刪除</button></div>
                      <label className="text-sm font-bold">題型</label>
                      <select className="w-full border rounded-xl p-2 mt-1 mb-3" value={q.type} onChange={(e) => updateQuestion(index, { type: e.target.value })}><option value="dialogue">dialogue</option><option value="short">short</option><option value="single">single</option></select>
                      <label className="text-sm font-bold">題幹</label>
                      <textarea className="w-full border rounded-xl p-2 mt-1 mb-3" value={q.stem} onChange={(e) => updateQuestion(index, { stem: e.target.value })} />
                      <label className="text-sm font-bold">參考答案</label>
                      <textarea className="w-full border rounded-xl p-2 mt-1 mb-3" value={q.answer} onChange={(e) => updateQuestion(index, { answer: e.target.value })} />
                      <label className="text-sm font-bold">教師解析</label>
                      <textarea className="w-full border rounded-xl p-2 mt-1" value={q.explanation} onChange={(e) => updateQuestion(index, { explanation: e.target.value })} />
                    </div>
                  ))}
                </div>
              </div>
            ) : <p className="text-slate-500">請先生成案例與題目。</p>}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
