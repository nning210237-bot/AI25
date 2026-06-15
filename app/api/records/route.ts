import { NextRequest, NextResponse } from "next/server";
import { id, seedStore, store, notDeletedRecords } from "@/lib/store";
export async function GET() { seedStore(); return NextResponse.json({ok:true,records:notDeletedRecords()}); }
export async function POST(req: NextRequest) {
  seedStore(); const body=await req.json(); const now=Date.now();
  const item={id:id("record"),studentName:body.studentName||"匿名學員",studentNo:body.studentNo||"",topic:body.topic||"成人吞嚥評估",mode:body.mode||"OSCE",caseId:body.caseId||"",score:Number(body.score||0),teacherComment:body.teacherComment||"",aiComment:body.aiComment||"",transcript:body.transcript||[],scoring:body.scoring||null,deleted:false,createdAt:now,updatedAt:now};
  store.records.unshift(item); return NextResponse.json({ok:true,record:item});
}
export async function DELETE(req: NextRequest) {
  seedStore(); const id=req.nextUrl.searchParams.get("id"); const hard=req.nextUrl.searchParams.get("hard")==="true";
  if(hard) store.records=store.records.filter(x=>x.id!==id); else { const item=store.records.find(x=>x.id===id); if(item) item.deleted=true; }
  return NextResponse.json({ok:true});
}
