import { NextRequest, NextResponse } from "next/server";
import { id, seedStore, store } from "@/lib/store";

export async function POST(req: NextRequest) {
  seedStore();
  const body = await req.json();
  const caseData = store.cases.find((item) => item.id === body.caseId) || store.cases.find((item) => item.status === "published") || store.cases[0];
  if (!caseData) return NextResponse.json({ ok: false, error: "找不到案例" }, { status: 404 });

  const opening = caseData.openingLine || "你好，請問你可以幫我嗎？";
  const session = {
    id: id("session"),
    studentName: body.studentName || "匿名學員",
    studentNo: body.studentNo || "",
    caseId: caseData.id,
    caseData,
    history: [{ role: "assistant" as const, content: opening }],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  store.sessions.unshift(session);
  return NextResponse.json({ ok: true, session });
}
