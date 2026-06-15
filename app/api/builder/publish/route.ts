import { NextRequest, NextResponse } from "next/server";
import { seedStore, store } from "@/lib/store";

export async function POST(req: NextRequest) {
  seedStore();
  const body = await req.json();
  const now = Date.now();
  const item = { ...body, status: "published", publishedAt: now, updatedAt: now, createdAt: body.createdAt || now };
  const index = store.cases.findIndex((caseItem) => caseItem.id === item.id);
  if (index >= 0) store.cases[index] = item;
  else store.cases.unshift(item);
  return NextResponse.json({ ok: true, case: item, studentVersion: item, note: "Student Version directly references the published Teacher Draft." });
}
