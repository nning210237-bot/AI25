import { NextResponse } from "next/server";
import { notDeletedRecords, seedStore, store } from "@/lib/store";
export async function GET() {
  seedStore(); const records=notDeletedRecords();
  const avg=records.length?Math.round(records.reduce((s,x)=>s+(x.score??0),0)/records.length):0;
  return NextResponse.json({ok:true,stats:{prompts:store.prompts.length,cases:store.cases.length,courses:store.courses.length,records:records.length,sessions:store.sessions.length,students:new Set(records.map(x=>x.studentNo||x.studentName)).size,averageScore:avg},recentCases:store.cases.slice(0,5),recentRecords:records.slice(0,5)});
}
