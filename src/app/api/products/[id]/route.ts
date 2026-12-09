import { requireApiRole } from "@/lib/server-auth";
import {NextResponse} from "next/server";import {ObjectId} from "mongodb";import {getDb} from "@/lib/db";
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){
  const auth = await requireApiRole("admin");
  if (auth) return auth;try{const {id}=await params;if(!ObjectId.isValid(id))return NextResponse.json({error:"Invalid id"},{status:400});const b=await req.json();const update:Record<string,unknown>={updatedAt:new Date()};for(const k of ["name","categoryId","price","active","imageData"])if(b[k]!==undefined)update[k]=b[k];const db=await getDb();await db.collection("products").updateOne({_id:new ObjectId(id)},{$set:update});return NextResponse.json({ok:true});}catch{return NextResponse.json({error:"Database unavailable"},{status:503});}}
