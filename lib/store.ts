export type PromptItem = {
  id: string; category: string; title: string; content: string; favorite: boolean; createdAt: number; updatedAt: number;
};

export type QuestionItem = {
  id: string; stem: string; type: "single" | "short" | "dialogue"; options?: string[]; answer?: string; explanation?: string;
};

export type CaseItem = {
  id: string; title: string; topic: string; level: "UGY" | "PGY"; mode: string; content: string;
  roleSetting?: string; aiRole?: string; voiceGender?: "male" | "female"; openingLine?: string;
  rubric?: string; epaAnchor?: string; ilpTemplate?: string;
  questions?: QuestionItem[]; status?: "draft" | "published"; publishedAt?: number; promptId?: string;
  createdAt: number; updatedAt: number;
};

export type CourseItem = { id: string; title: string; code: string; caseId?: string; active: boolean; createdAt: number; };

export type RecordItem = {
  id: string; studentName: string; studentNo?: string; topic: string; mode: string; caseId?: string; score?: number;
  teacherComment?: string; aiComment?: string; transcript?: any[]; scoring?: any; deleted?: boolean; createdAt: number; updatedAt: number;
};

export type VoiceSession = {
  id: string; studentName: string; studentNo?: string; caseId: string; caseData: CaseItem; history: {role:"assistant"|"user"; content:string}[];
  createdAt: number; updatedAt: number;
};

type MemoryStore = { prompts: PromptItem[]; cases: CaseItem[]; courses: CourseItem[]; records: RecordItem[]; sessions: VoiceSession[]; seeded: boolean; };

const globalForStore = globalThis as unknown as { teachflowStep3003?: MemoryStore };

export const store: MemoryStore = globalForStore.teachflowStep3003 ?? {
  prompts: [], cases: [], courses: [], records: [], sessions: [], seeded: false
};
globalForStore.teachflowStep3003 = store;

export function id(prefix: string) { return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`; }
export function courseCode() { return `ST${Math.floor(1000 + Math.random() * 9000)}`; }

export function seedStore() {
  if (store.seeded) return store;
  const now = Date.now();
  store.prompts = [
    { id:id("prompt"), category:"OSCE", title:"OSCE標準化病人互動", content:"請生成OSCE標準化病人案例，包含角色設定、開場白、問診重點、評分規準、EPA與ILP建議。", favorite:true, createdAt:now, updatedAt:now },
    { id:id("prompt"), category:"DOPS", title:"DOPS操作檢核", content:"請生成DOPS操作流程案例，包含操作步驟、安全檢核、錯誤提醒、教師回饋與Checklist。", favorite:false, createdAt:now, updatedAt:now },
    { id:id("prompt"), category:"CbD", title:"CbD臨床推理追問", content:"請生成CbD個案討論，包含口頭報告、臨床推理追問、治療計畫與反思問題。", favorite:false, createdAt:now, updatedAt:now },
    { id:id("prompt"), category:"Mini-CEX", title:"Mini-CEX臨床互動", content:"請生成Mini-CEX臨床互動案例，強調溝通、臨床判斷、專業態度與回饋。", favorite:false, createdAt:now, updatedAt:now },
  ];
  const caseId = id("case");
  store.cases = [{
    id: caseId,
    title:"中風後成人吞嚥評估 OSCE",
    topic:"成人吞嚥評估",
    level:"PGY",
    mode:"OSCE",
    content:"72歲男性，中風後進食易嗆咳，需進行床邊吞嚥評估與衛教。個案對於喝水嗆咳感到焦慮，家屬也擔心吸入性肺炎風險。",
    roleSetting:"AI扮演焦慮但配合的男性病人。若學員問到家屬觀察，可補充最近三天喝水更容易咳。",
    aiRole:"AI病人",
    voiceGender:"male",
    openingLine:"你好，我最近喝水常常會嗆到，家人很擔心我是不是會吸入性肺炎。",
    rubric:"資料蒐集25%、臨床推理25%、溝通技巧20%、專業態度15%、安全意識15%。",
    epaAnchor:"Level 4 可獨立執行需能完整評估、判斷風險並提出安全建議。",
    ilpTemplate:"加強病史詢問、吞嚥安全策略與臨床推理說明。",
    questions:[
      {id:id("q"), type:"dialogue", stem:"請開始向病人進行病史詢問。", answer:"應詢問嗆咳頻率、食物質地、肺炎史、意識狀態、用藥與進食姿勢。", explanation:"OSCE重點為資料蒐集與溝通。"},
      {id:id("q"), type:"short", stem:"請提出下一步床邊吞嚥評估重點。", answer:"口腔動作、咳嗽能力、聲音品質、試吃安全與生命徵象。", explanation:"需符合安全與臨床推理。"},
    ],
    status:"published",
    publishedAt:now,
    createdAt:now,
    updatedAt:now,
  }];
  store.courses = [{ id:id("course"), title:"成人吞嚥OSCE練習課", code:courseCode(), caseId, active:true, createdAt:now }];
  store.records = [
    { id:id("record"), studentName:"王小明", studentNo:"PGY001", topic:"成人吞嚥評估", mode:"OSCE", caseId, score:82, teacherComment:"病史詢問完整，安全策略可再加強。", aiComment:"建議補強吞嚥安全與臨床推理說明。", deleted:false, createdAt:now-86400000*3, updatedAt:now-86400000*3 },
    { id:id("record"), studentName:"王小明", studentNo:"PGY001", topic:"成人吞嚥評估", mode:"OSCE", caseId, score:88, teacherComment:"能提出較完整的評估與衛教。", aiComment:"臨床推理較前次進步。", deleted:false, createdAt:now-86400000, updatedAt:now-86400000 },
  ];
  store.seeded = true;
  return store;
}
export function notDeletedRecords() { return store.records.filter(r => !r.deleted); }
