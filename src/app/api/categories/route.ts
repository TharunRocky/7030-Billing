import { requireApiAuth, requireApiRole } from "@/lib/server-auth";
import {NextResponse} from "next/server";import {getDb} from "@/lib/db";
export async function GET(){
  const auth = await requireApiAuth();
  if (auth) return auth;try{const db=await getDb();const rows=await db.collection("categories").find({}).sort({name:1}).toArray();return NextResponse.json(rows.map(x=>({...x,_id:String(x._id)})));}catch{return NextResponse.json({error:"Database unavailable"},{status:503});}}
export async function POST(req:Request){
  const auth = await requireApiRole("admin");
  if (auth) return auth;try{const body=await req.json();if(!body.name)return NextResponse.json({error:"Name required"},{status:400});const db=await getDb();const doc={name:String(body.name),slug:String(body.slug||body.name.toLowerCase().replace(/\s+/g,"-")),active:true,createdAt:new Date()};const result=await db.collection("categories").insertOne(doc);return NextResponse.json({...doc,_id:String(result.insertedId)});}catch{return NextResponse.json({error:"Database unavailable"},{status:503});}}
