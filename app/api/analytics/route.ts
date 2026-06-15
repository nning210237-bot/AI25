import { NextRequest, NextResponse } from "next/server";
import { notDeletedRecords, seedStore } from "@/lib/store";
export async function GET(req: NextRequest) {
  seedStore(); const studentName=req.nextUrl.searchParams.get("studentName"); const studentNo=req.nextUrl.searchParams.get("studentNo"); const topic=req.nextUrl.searchParams.get("topic");
  let records=notDeletedRecords();
  if(studentName) records=records.filter(x=>x.studentName===studentName);
  if(studentNo) records=records.filter(x=>x.studentNo===studentNo);
  if(topic) records=records.filter(x=>x.topic===topic);
  records.sort((a,b)=>a.createdAt-b.createdAt);
  return NextResponse.json({ok:true,points:records.map((x,i)=>({index:i+1,date:x.createdAt,score:x.score??0,topic:x.topic,mode:x.mode,studentName:x.studentName}))});
}
