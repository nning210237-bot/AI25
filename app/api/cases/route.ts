import { NextRequest, NextResponse } from "next/server";
import { id, seedStore, store } from "@/lib/store";
export async function GET(req: NextRequest) {
  seedStore(); const topic=req.nextUrl.searchParams.get("topic"); const status=req.nextUrl.searchParams.get("status");
  let cases=topic?store.cases.filter(x=>x.topic===topic):store.cases;
  if(status) cases=cases.filter(x=>x.status===status);
  return NextResponse.json({ok:true,cases});
}
export async function POST(req: NextRequest) {
  seedStore(); const body=await req.json(); const now=Date.now();
  const item={ id: body.id || id("case"), title:body.title||"未命名案例", topic:body.topic||"成人吞嚥評估", level:body.level||"UGY", mode:body.mode||"OSCE", content:body.content||"", roleSetting:body.roleSetting||"", aiRole:body.aiRole||"AI病人", voiceGender:body.voiceGender||"female", openingLine:body.openingLine||"你好，請問你可以幫我嗎？", rubric:body.rubric||"", epaAnchor:body.epaAnchor||"", ilpTemplate:body.ilpTemplate||"", questions:body.questions||[], status:body.status||"draft", promptId:body.promptId||"", createdAt:body.createdAt||now, updatedAt:now, publishedAt:body.publishedAt };
  const idx=store.cases.findIndex(x=>x.id===item.id);
  if(idx>=0) store.cases[idx]=item; else store.cases.unshift(item);
  return NextResponse.json({ok:true,case:item});
}
export async function DELETE(req: NextRequest) {
  seedStore(); const id=req.nextUrl.searchParams.get("id"); store.cases=store.cases.filter(x=>x.id!==id); return NextResponse.json({ok:true});
}
