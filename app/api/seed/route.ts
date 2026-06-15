import { NextResponse } from "next/server";
import { seedStore, store } from "@/lib/store";
export async function GET() {
  seedStore();
  return NextResponse.json({ ok:true, counts:{ prompts:store.prompts.length, cases:store.cases.length, courses:store.courses.length, records:store.records.length, sessions:store.sessions.length }});
}
