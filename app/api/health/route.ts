import {NextResponse} from "next/server";
import {getDb} from "@/lib/db";
export const runtime="nodejs";
export async function GET(){
  const configured=Boolean(process.env.SUPABASE_DB_URL||process.env.DATABASE_URL||process.env.POSTGRES_URL);
  if(!configured)return NextResponse.json({status:"DEGRADED",database:"NOT_CONFIGURED",storage:"UNAVAILABLE"},{status:503});
  try{
    const db=getDb();
    const rows=await db`SELECT
      to_regclass('public.tracked_assets') AS tracked_assets,
      to_regclass('public.observations') AS observations,
      to_regclass('public.thesis_versions') AS thesis_versions,
      to_regclass('public.integrations') AS integrations,
      to_regclass('public.ingestion_runs') AS ingestion_runs,
      to_regclass('public.asset_identity_reviews') AS asset_identity_reviews`;
    const schemaReady=Object.values(rows[0]||{}).every(Boolean);
    if(!schemaReady)return NextResponse.json({status:"DEGRADED",database:"CONNECTED",storage:"SCHEMA_NOT_APPLIED"},{status:503});
    return NextResponse.json({status:"OK",database:"CONNECTED",storage:"READY",checkedAt:new Date().toISOString()});
  }catch{return NextResponse.json({status:"DEGRADED",database:"UNREACHABLE",storage:"UNAVAILABLE"},{status:503});}
}
