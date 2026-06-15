import { NextRequest, NextResponse } from "next/server";
import { id, seedStore, store } from "@/lib/store";
export async function GET() { seedStore(); return NextResponse.json({ ok:true, prompts:store.prompts }); }
export async function POST(req: NextRequest) {
  seedStore(); const body=await req.json(); const now=Date.now();
  const item={ id:id("prompt"), category:body.category||"OSCE", title:body.title||"未命名Prompt", content:body.content||"", favorite:Boolean(body.favorite), createdAt:now, updatedAt:now };
  store.prompts.unshift(item); return NextResponse.json({ ok:true, prompt:item });
}
export async function PUT(req: NextRequest) {
  seedStore(); const body=await req.json(); const i=store.prompts.findIndex(x=>x.id===body.id);
  if(i<0) return NextResponse.json({ok:false,error:"Prompt not found"},{status:404});
  store.prompts[i]={...store.prompts[i],...body,updatedAt:Date.now()}; return NextResponse.json({ok:true,prompt:store.prompts[i]});
}
export async function DELETE(req: NextRequest) {
  seedStore(); const id=req.nextUrl.searchParams.get("id"); store.prompts=store.prompts.filter(x=>x.id!==id); return NextResponse.json({ok:true});
}
