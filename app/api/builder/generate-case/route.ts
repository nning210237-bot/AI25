import { NextRequest, NextResponse } from "next/server";
import { id, seedStore, store } from "@/lib/store";
import { callOpenAIText, parseJsonObject } from "@/lib/openai";

function fallbackCase(input: any, promptContent: string) {
  const now = Date.now();
  const isChild = String(input.topic || "").includes("兒童");
  const isVoice = String(input.topic || "").includes("嗓音");
  const voiceGender = isChild || isVoice ? "female" : "male";
  const role = isChild ? "AI家屬" : "AI病人";

  return {
    id: id("case"),
    title: input.title || `${input.topic}｜${input.level}｜${input.mode}案例`,
    topic: input.topic,
    level: input.level,
    mode: input.mode,
    promptId: input.promptId || "",
    content: `【案例背景】
這是一個${input.level}程度的「${input.topic}」${input.mode}教案。

【主訴】
個案因主要功能困擾前來接受語言治療評估或介入。

【現病史】
請學員依照${input.mode}情境進行資料蒐集、臨床推理與回應。

【教師需求】
${input.teacherNeed || "無"}

【套用Prompt】
${promptContent || "未指定Prompt"}

【評估重點】
1. 掌握核心問題
2. 提出合適評估或治療計畫
3. 同理溝通
4. 具備安全意識與專業態度`,
    roleSetting: isChild ? "AI扮演焦慮但願意合作的家長，必要時補充兒童表現。" : "AI扮演焦慮但願意合作的標準化病人。",
    aiRole: role,
    voiceGender,
    openingLine: isChild ? "老師您好，我想請問我的孩子說話比較慢，這樣需要評估嗎？" : "你好，我最近的狀況有點困擾，想請你幫我看看。",
    rubric: "資料蒐集25%、臨床推理25%、溝通技巧20%、專業態度15%、安全意識15%。",
    epaAnchor: "Level 1觀察；Level 2共同操作；Level 3間接監督；Level 4可獨立執行；Level 5可教學。",
    ilpTemplate: "依照錯題與互動表現建立短期ILP：學習目標、練習策略、教師回饋與追蹤方式。",
    questions: [],
    status: "draft",
    createdAt: now,
    updatedAt: now,
  };
}

export async function POST(req: NextRequest) {
  seedStore();
  const input = await req.json();
  const promptItem = store.prompts.find((item) => item.id === input.promptId);
  const promptContent = promptItem?.content || "";
  const base = fallbackCase(input, promptContent);

  const prompt = `
你是語言治療臨床教師與CBME/EPA評核專家。請輸出有效JSON，不要markdown。

請生成一個TeachFlow AI教案案例。

設定：
教案名稱：${input.title}
主題：${input.topic}
程度：${input.level}
模式：${input.mode}
教師需求：${input.teacherNeed || "無"}
套用Prompt：${promptContent || "無"}

JSON格式：
{
  "title": "",
  "content": "完整案例內容，包含主訴、病史、背景、評估/治療重點、隱藏資訊與臨床任務",
  "roleSetting": "AI扮演角色、年齡、性別、情緒、回應方式",
  "aiRole": "AI病人/AI家屬/AI考官/AI教師",
  "voiceGender": "male 或 female",
  "openingLine": "AI角色開場白",
  "rubric": "評分規準",
  "epaAnchor": "EPA授權判斷標準",
  "ilpTemplate": "ILP建議模板"
}

要求：
1. UGY偏基礎觀察與初步判斷，PGY偏臨床推理與獨立處置。
2. OSCE/Mini-CEX強調問診、溝通與臨床判斷。
3. DOPS強調操作步驟、安全與Checklist。
4. CbD強調口頭報告、臨床推理與治療計畫。
5. ad-hoc EPA強調授權等級證據。
`;

  try {
    const text = await callOpenAIText(prompt, 0.3);
    const ai = parseJsonObject(text);
    const caseData = ai ? { ...base, ...ai, id: base.id, topic: input.topic, level: input.level, mode: input.mode, promptId: input.promptId, status: "draft", createdAt: base.createdAt, updatedAt: Date.now(), questions: [] } : base;
    return NextResponse.json({ ok: true, case: caseData, source: ai ? "openai" : "fallback" });
  } catch (error: any) {
    return NextResponse.json({ ok: true, case: base, source: "fallback", warning: error.message });
  }
}
