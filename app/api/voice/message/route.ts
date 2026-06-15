import { NextRequest, NextResponse } from "next/server";
import { seedStore, store } from "@/lib/store";
import { callOpenAIText } from "@/lib/openai";

function fallbackReply(caseData: any, userMessage: string) {
  if (caseData.mode === "DOPS") return "我了解。請你繼續說明下一個操作步驟，並注意安全檢核。";
  if (caseData.mode === "CbD") return "你提到這個判斷，請再說明你的臨床推理依據是什麼？";
  if (caseData.mode === "Mini-CEX") return "我有點擔心，請你再用比較容易理解的方式跟我說明。";
  if (caseData.mode === "ad-hoc EPA") return "請你說明你認為自己可以獨立執行的證據。";
  return "我了解。這個情況大概持續一段時間了，請問你還需要知道什麼？";
}

export async function POST(req: NextRequest) {
  seedStore();
  const body = await req.json();
  const session = store.sessions.find((item) => item.id === body.sessionId);
  if (!session) return NextResponse.json({ ok: false, error: "找不到Session" }, { status: 404 });

  const userMessage = body.message || "";
  session.history.push({ role: "user", content: userMessage });

  const transcript = session.history.map((m) => `${m.role === "user" ? "學員" : "AI"}：${m.content}`).join("\n");
  const prompt = `
你正在進行TeachFlow AI臨床語音模擬。

模式：${session.caseData.mode}
主題：${session.caseData.topic}
程度：${session.caseData.level}
案例：${session.caseData.content}
AI角色：${session.caseData.aiRole || "AI病人"}
角色設定：${session.caseData.roleSetting}
評分規準：${session.caseData.rubric}

對話紀錄：
${transcript}

學員最新輸入：
${userMessage}

請依角色自然回應，100字內。
OSCE/Mini-CEX：扮演病人或家屬。
CbD：扮演考官追問臨床推理。
DOPS：扮演考官確認操作步驟。
ad-hoc EPA：扮演教師追問可否獨立執行的證據。
不要直接公布完整答案。
`;

  let reply = fallbackReply(session.caseData, userMessage);
  try {
    const ai = await callOpenAIText(prompt, 0.4);
    if (ai) reply = ai;
  } catch {}

  session.history.push({ role: "assistant", content: reply });
  session.updatedAt = Date.now();
  return NextResponse.json({ ok: true, session, reply });
}
