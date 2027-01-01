import {NextRequest,NextResponse} from "next/server";
import {getDb} from "@/lib/db";
import {requireAdmin} from "@/lib/auth";
export const runtime="nodejs";
export async function GET(request:NextRequest,context:{params:Promise<{id:string}>}){const auth=requireAdmin(request);if(!auth.ok)return NextResponse.json({error:auth.error},{status:auth.status});const{id}=await context.params;try{const db=getDb();const observations=await db`SELECT id,previous_observation_id,provider_key,metrics,observed_at,retrieved_at,source_url,source_tier,freshness,label FROM observations WHERE asset_id=${id} ORDER BY retrieved_at DESC LIMIT 50`;return NextResponse.json({observations});}catch{return NextResponse.json({error:"DATABASE_UNAVAILABLE"},{status:503});}}