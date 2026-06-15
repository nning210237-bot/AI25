"use client";

import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/Card";
import { PageHeader } from "@/components/PageHeader";
import { useEffect, useState } from "react";

type CaseItem = {
  id: string;
  title: string;
  topic: string;
  level: string;
  mode: string;
  voiceGender?: "male" | "female";
  openingLine?: string;
  content: string;
  roleSetting?: string;
  aiRole?: string;
};

type Session = {
  id: string;
  caseData: CaseItem;
  history: { role: "assistant" | "user"; content: string }[];
};

export default function VoiceSimulationPage() {
  const [cases, setCases] = useState<CaseItem[]>([]);
  const [caseId, setCaseId] = useState("");
  const [studentName, setStudentName] = useState("王小明");
  const [studentNo, setStudentNo] = useState("PGY001");
  const [session, setSession] = useState<Session | null>(null);
  const [message, setMessage] = useState("");
  const [score, setScore] = useState<any>(null);
  const [loading, setLoading] = useState("");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [lastSpokenText, setLastSpokenText] = useState("");

  async function loadCases() {
    await fetch("/api/seed");
    const res = await fetch("/api/cases?status=published");
    const data = await res.json();
    setCases(data.cases || []);
    if (data.cases?.[0]) setCaseId(data.cases[0].id);
  }

  useEffect(() => {
    loadCases();
  }, []);

  function pickChineseVoice(gender: "male" | "female" = "female") {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();

    const zhVoices = voices.filter((voice) => {
      const text = `${voice.lang} ${voice.name}`.toLowerCase();
      return (
        text.includes("zh-tw") ||
        text.includes("zh-hant") ||
        text.includes("taiwan") ||
        text.includes("mandarin") ||
        text.includes("chinese") ||
        text.includes("國語") ||
        text.includes("中文")
      );
    });

    const pool = zhVoices.length ? zhVoices : voices;

    if (gender === "male") {
      return (
        pool.find((v) => /male|男|hao|yunjian|kang/i.test(v.name)) ||
        pool.find((v) => /zh|chinese|mandarin|taiwan/i.test(`${v.lang} ${v.name}`)) ||
        pool[0] ||
        null
      );
    }

    return (
      pool.find((v) => /female|女|mei|xiaoxiao|ting/i.test(v.name)) ||
      pool.find((v) => /zh|chinese|mandarin|taiwan/i.test(`${v.lang} ${v.name}`)) ||
      pool[0] ||
      null
    );
  }

  function cleanForSpeech(text: string) {
    return text
      .replace(/\*\*/g, "")
      .replace(/[#`_>~]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function speak(text: string, gender: "male" | "female" = "female") {
    const finalText = cleanForSpeech(text);
    setLastSpokenText(finalText);

    if (!autoSpeak) return;
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(finalText);
    utterance.lang = "zh-TW";
    utterance.rate = 0.88;
    utterance.pitch = gender === "male" ? 0.88 : 1.03;
    utterance.volume = 1;

    const voice = pickChineseVoice(gender);
    if (voice) utterance.voice = voice;

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function startSpeechRecognition() {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("此瀏覽器不支援語音辨識，建議使用 Chrome 或 Edge。");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "zh-TW";
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      setMessage(event.results[0][0].transcript);
    };

    recognition.start();
  }

  async function startSession() {
    setLoading("start");
    setScore(null);
    stopSpeaking();

    const res = await fetch("/api/voice/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ caseId, studentName, studentNo }),
    });

    const data = await res.json();
    setSession(data.session);
    setLoading("");

    const opening = data.session?.history?.[0]?.content;
    if (opening) speak(opening, data.session.caseData.voiceGender || "female");
  }

  async function sendMessage() {
    if (!session || !message.trim()) return;

    const userText = message.trim();
    setMessage("");
    setLoading("message");

    const optimistic = {
      ...session,
      history: [...session.history, { role: "user" as const, content: userText }],
    };
    setSession(optimistic);

    const res = await fetch("/api/voice/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: session.id, message: userText }),
    });

    const data = await res.json();
    setSession(data.session);
    setLoading("");

    if (data.reply) {
      speak(data.reply, data.session.caseData.voiceGender || "female");
    }
  }

  async function scoreSession() {
    if (!session) return;

    setLoading("score");
    stopSpeaking();

    const res = await fetch("/api/voice/score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: session.id }),
    });

    const data = await res.json();
    setScore(data.scoring);
    setLoading("");
  }

  const selectedCase = cases.find((caseItem) => caseItem.id === caseId);

  return (
    <AppShell>
      <PageHeader
        title="AI Voice Simulation"
        description="AI病人／家屬／考官語音互動。FIXED3已修正朗讀重疊與中文語音不穩問題，並加入朗讀文字預覽。"
      />

      <div className="grid gap-4 xl:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          <Card title="模擬設定">
            <label className="text-sm font-bold">姓名</label>
            <input
              className="w-full border rounded-xl p-2 mt-1 mb-3"
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
            />

            <label className="text-sm font-bold">學號</label>
            <input
              className="w-full border rounded-xl p-2 mt-1 mb-3"
              value={studentNo}
              onChange={(event) => setStudentNo(event.target.value)}
            />

            <label className="text-sm font-bold">選擇 Published 案例</label>
            <select
              className="w-full border rounded-xl p-2 mt-1 mb-3"
              value={caseId}
              onChange={(event) => setCaseId(event.target.value)}
            >
              {cases.map((caseItem) => (
                <option key={caseItem.id} value={caseItem.id}>
                  {caseItem.title}｜{caseItem.mode}
                </option>
              ))}
            </select>

            <div className="mb-3 rounded-xl border p-3">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(event) => setAutoSpeak(event.target.checked)}
                />
                自動朗讀 AI 回覆
              </label>
              <p className="mt-2 text-xs text-slate-500">
                若電腦內建中文語音包不穩，可先關閉自動朗讀，只保留文字互動。
              </p>
            </div>

            {selectedCase ? (
              <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600 leading-6">
                <div>
                  {selectedCase.topic}｜{selectedCase.level}｜{selectedCase.mode}
                </div>
                <div>Voice：{selectedCase.voiceGender || "female"}</div>
                <div>Role：{selectedCase.aiRole || "AI"}</div>
                <div className="mt-2">{selectedCase.roleSetting}</div>
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                disabled={loading === "start"}
                onClick={startSession}
                className="rounded-xl bg-teach-700 text-white px-4 py-2 disabled:opacity-50"
              >
                {loading === "start" ? "開始中..." : "開始語音模擬"}
              </button>
              <button
                onClick={stopSpeaking}
                className="rounded-xl bg-slate-100 text-slate-700 px-4 py-2"
              >
                停止朗讀
              </button>
            </div>
          </Card>

          <Card title="朗讀文字預覽">
            {lastSpokenText ? (
              <p className="text-sm leading-7 text-slate-700">{lastSpokenText}</p>
            ) : (
              <p className="text-sm text-slate-500">尚未朗讀。</p>
            )}
          </Card>

          <Card title="AI評分">
            <button
              disabled={!session || loading === "score"}
              onClick={scoreSession}
              className="rounded-xl bg-emerald-600 text-white px-4 py-2 disabled:opacity-50"
            >
              {loading === "score" ? "評分中..." : "結束並 AI 評分"}
            </button>

            {score ? (
              <pre className="mt-4 max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-50">
                {JSON.stringify(score, null, 2)}
              </pre>
            ) : (
              <p className="mt-3 text-sm text-slate-500">尚未評分。</p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="對話區">
            <div className="h-[420px] overflow-auto rounded-2xl border bg-slate-50 p-4">
              {session?.history?.map((item, index) => (
                <div
                  key={index}
                  className={`mb-3 flex ${
                    item.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                      item.role === "user"
                        ? "bg-teach-700 text-white"
                        : "bg-white border"
                    }`}
                  >
                    <div className="mb-1 text-xs opacity-70">
                      {item.role === "user"
                        ? "學員"
                        : session.caseData.aiRole || "AI"}
                    </div>
                    {item.content}
                  </div>
                </div>
              ))}

              {!session ? <p className="text-slate-500">請先開始語音模擬。</p> : null}
            </div>

            <textarea
              className="mt-4 w-full rounded-xl border p-3 min-h-28"
              placeholder="可按語音辨識，或直接輸入文字..."
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />

            <div className="flex flex-wrap gap-2">
              <button
                onClick={startSpeechRecognition}
                className="rounded-xl bg-teach-50 text-teach-700 px-4 py-2"
              >
                🎤 語音輸入
              </button>
              <button
                disabled={!session || loading === "message"}
                onClick={sendMessage}
                className="rounded-xl bg-teach-700 text-white px-4 py-2 disabled:opacity-50"
              >
                {loading === "message" ? "AI回應中..." : "送出"}
              </button>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
