import { requireApiRole } from "@/lib/server-auth";
import {NextResponse} from "next/server";import {getDb} from "@/lib/db";
export async function POST(){
  const auth = await requireApiRole("admin");
  if (auth) return auth;try{const db=await getDb();const col=db.collection("categories");for(const [name,slug] of [["Coffee","coffee"],["Tiffins","tiffins"],["Snacks","snacks"]])await col.updateOne({slug},{$setOnInsert:{name,slug,active:true,createdAt:new Date()}},{upsert:true});return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Database unavailable"},{status:503});}}
