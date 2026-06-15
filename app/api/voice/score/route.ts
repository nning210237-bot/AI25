import { NextRequest, NextResponse } from "next/server";
import { id, seedStore, store } from "@/lib/store";
import { callOpenAIText, parseJsonObject } from "@/lib/openai";

function fallbackScoring() {
  return {
    overallScore: 80,
    dimensions: [
      { name: "資料蒐集", score: 80, comment: "能完成基本資料蒐集。" },
      { name: "臨床推理", score: 78, comment: "推理方向正確，但理由可更完整。" },
      { name: "溝通技巧", score: 85, comment: "能以清楚語句與個案互動。" },
      { name: "專業態度", score: 88, comment: "態度穩定且具同理。" }
    ],
    epaLevel: "Level 3b",
    strengths: ["能完成基本互動", "具備初步臨床判斷"],
    improvements: ["補強安全風險判斷", "加強臨床推理說明"],
    ilp: "建議安排一次相同主題模擬練習，並由教師針對臨床推理與安全策略給予回饋。"
  };
}

export async function POST(req: NextRequest) {
  seedStore();
  const body = await req.json();
  const session = store.sessions.find((item) => item.id === body.sessionId);
  if (!session) return NextResponse.json({ ok: false, error: "找不到Session" }, { status: 404 });

  const transcript = session.history.map((m) => `${m.role === "user" ? "學員" : "AI"}：${m.content}`).join("\n");

  const prompt = `
你是語言治療臨床教師與CBME評核專家。請根據以下互動紀錄評分。

案例：${session.caseData.content}
模式：${session.caseData.mode}
Rubric：${session.caseData.rubric}
EPA：${session.caseData.epaAnchor}

對話紀錄：
${transcript}

請輸出有效JSON，不要markdown：
{
  "overallScore": 0,
  "dimensions": [
    {"name":"資料蒐集","score":0,"comment":""},
    {"name":"臨床推理","score":0,"comment":""},
    {"name":"溝通技巧","score":0,"comment":""},
    {"name":"專業態度","score":0,"comment":""}
  ],
  "epaLevel": "",
  "strengths": [],
  "improvements": [],
  "ilp": ""
}
`;

  let scoring = fallbackScoring();
  try {
    const text = await callOpenAIText(prompt, 0.2);
    const parsed = parseJsonObject(text);
    if (parsed) scoring = parsed;
  } catch {}

  const record = {
    id: id("record"),
    studentName: session.studentName,
    studentNo: session.studentNo,
    topic: session.caseData.topic,
    mode: session.caseData.mode,
    caseId: session.caseId,
    score: Number(scoring.overallScore || 0),
    teacherComment: "",
    aiComment: scoring.ilp || "",
    transcript: session.history,
    scoring,
    deleted: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  store.records.unshift(record);

  return NextResponse.json({ ok: true, scoring, record });
}
