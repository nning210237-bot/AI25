import { NextRequest, NextResponse } from "next/server";
import { seedStore, store } from "@/lib/store";

export async function POST(req: NextRequest) {
  seedStore();
  const body = await req.json();
  const now = Date.now();
  const item = { ...body, status: "draft", updatedAt: now, createdAt: body.createdAt || now };
  const index = store.cases.findIndex((caseItem) => caseItem.id === item.id);
  if (index >= 0) store.cases[index] = item;
  else store.cases.unshift(item);
  return NextResponse.json({ ok: true, case: item });
}
