import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
export async function GET(){try{await getDb();return NextResponse.json({ok:true,mongodb:true});}catch{return NextResponse.json({ok:true,mongodb:false,mode:"local-fallback"});}}
