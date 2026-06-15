import { NextRequest, NextResponse } from "next/server";
import { id } from "@/lib/store";
import { callOpenAIText, parseJsonArray } from "@/lib/openai";

function fallbackQuestions(caseData: any) {
  return [
    { id: id("q"), type: "dialogue", stem: `【${caseData.mode}】請開始與個案或家屬互動，蒐集最重要的病史資料。`, answer: "應確認主訴、發生時間、嚴重度、功能影響、醫療史與安全風險。", explanation: "重點在資料蒐集與溝通技巧。" },
    { id: id("q"), type: "short", stem: "根據目前案例，你會優先安排哪些評估或觀察？", answer: "需依主題選擇合適評估，並說明臨床理由與安全考量。", explanation: "重點在臨床推理與評估規劃。" },
    { id: id("q"), type: "short", stem: "請提出初步介入或衛教建議。", answer: "建議需符合個案問題、程度與安全原則。", explanation: "重點在治療規劃與衛教表達。" },
    { id: id("q"), type: "short", stem: "若要判斷是否達到EPA較高授權等級，你會觀察哪些能力證據？", answer: "能獨立完成資料整合、風險判斷、處置規劃、清楚溝通與反思。", explanation: "重點在EPA授權證據。" },
  ];
}

export async function POST(req: NextRequest) {
  const caseData = await req.json();
  const fallback = fallbackQuestions(caseData);

  const prompt = `
你是語言治療臨床教師。請根據以下案例生成4題互動評核題，輸出有效JSON陣列，不要markdown。

案例：
${JSON.stringify(caseData, null, 2)}

JSON格式：
[
  {"type":"dialogue","stem":"","answer":"","explanation":""}
]

要求：
1. 題目必須與案例完全一致。
2. 題目要可用於學員作答或AI語音互動。
3. Teacher Draft與Student Version會共用這份Question DB。
4. 題目需涵蓋資料蒐集、臨床推理、處置/衛教、EPA證據。
`;

  try {
    const text = await callOpenAIText(prompt, 0.3);
    const ai = parseJsonArray(text);
    const questions = Array.isArray(ai) && ai.length ? ai.map((q: any) => ({ id: id("q"), type: q.type || "short", stem: q.stem || "", answer: q.answer || "", explanation: q.explanation || "" })) : fallback;
    return NextResponse.json({ ok: true, questions, source: ai ? "openai" : "fallback" });
  } catch (error: any) {
    return NextResponse.json({ ok: true, questions: fallback, source: "fallback", warning: error.message });
  }
}
