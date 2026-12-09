import { requireApiAuth, requireApiRole } from "@/lib/server-auth";
import {NextResponse} from "next/server";import {getDb} from "@/lib/db";
export async function GET(){
  const auth = await requireApiAuth();
  if (auth) return auth;try{const db=await getDb();const rows=await db.collection("products").find({}).sort({name:1}).toArray();return NextResponse.json(rows.map(x=>({...x,_id:String(x._id)})));}catch{return NextResponse.json({error:"Database unavailable"},{status:503});}}
export async function POST(req:Request){
  const auth = await requireApiRole("admin");
  if (auth) return auth;try{const b=await req.json();if(!b.name||!b.categoryId||!Number.isFinite(Number(b.price)))return NextResponse.json({error:"Invalid product"},{status:400});const doc={name:String(b.name),categoryId:String(b.categoryId),price:Number(b.price),imageData:typeof b.imageData==="string"?b.imageData:undefined,active:true,createdAt:new Date()};const db=await getDb();const r=await db.collection("products").insertOne(doc);return NextResponse.json({...doc,_id:String(r.insertedId)});}catch{return NextResponse.json({error:"Database unavailable"},{status:503});}}
