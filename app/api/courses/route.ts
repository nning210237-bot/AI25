import { NextRequest, NextResponse } from "next/server";
import { courseCode, id, seedStore, store } from "@/lib/store";
export async function GET() { seedStore(); return NextResponse.json({ok:true,courses:store.courses}); }
export async function POST(req: NextRequest) {
  seedStore(); const body=await req.json(); const item={id:id("course"),title:body.title||"未命名課程",code:courseCode(),caseId:body.caseId||store.cases[0]?.id,active:true,createdAt:Date.now()};
  store.courses.unshift(item); return NextResponse.json({ok:true,course:item});
}
