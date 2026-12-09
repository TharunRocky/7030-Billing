import { requireApiAuth } from "@/lib/server-auth";
import {NextResponse} from "next/server";import {getDb} from "@/lib/db";
export async function POST(req:Request){
  const auth = await requireApiAuth();
  if (auth) return auth;try{const body=await req.json() as {bills?:Array<Record<string,unknown>>};const bills=body.bills||[];const db=await getDb();const synced:string[]=[];for(const bill of bills){if(!bill.billNumber||!Array.isArray(bill.items))continue;await db.collection("bills").updateOne({billNumber:bill.billNumber},{$set:{...bill,status:"synced",syncedAt:new Date()}},{upsert:true});synced.push(String(bill.billNumber));}return NextResponse.json({synced,skipped:[]});}catch{return NextResponse.json({error:"Database unavailable"},{status:503});}}
