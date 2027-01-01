import {NextRequest,NextResponse} from "next/server";
import {z} from "zod";
import {requireAdmin} from "@/lib/auth";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const endpoint="https://www.binance.com/bapi/composite/v1/public/pgc/openApi/content/add";
const schema=z.object({text:z.string().trim().min(1).max(30000),title:z.string().trim().max(120).optional().default(""),confirmed:z.literal(true)});
export async function GET(){return NextResponse.json({provider:"BINANCE_SQUARE",apiKeyConfigured:Boolean(process.env.BINANCE_SQUARE_OPENAPI_KEY),adminGateConfigured:Boolean(process.env.NEXORA_ADMIN_TOKEN),supported:["TEXT_POST","TEXT_ONLY_ARTICLE"],media:"NOT_IMPLEMENTED"},{headers:{"Cache-Control":"no-store"}});}
export async function POST(request:NextRequest){
 const auth=requireAdmin(request);if(!auth.ok)return NextResponse.json({error:auth.error},{status:auth.status});
 const key=process.env.BINANCE_SQUARE_OPENAPI_KEY;if(!key)return NextResponse.json({error:"BINANCE_SQUARE_API_KEY_NOT_CONFIGURED"},{status:503});
 const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"INVALID_REQUEST",details:parsed.error.flatten()},{status:400});
 const {text,title}=parsed.data;const body:Record<string,unknown>={contentType:title?2:1,bodyTextOnly:text};if(title)body.title=title;
 try{
  const response=await fetch(endpoint,{method:"POST",headers:{"X-Square-OpenAPI-Key":key,"Content-Type":"application/json",clienttype:"binanceSkill"},body:JSON.stringify(body),signal:AbortSignal.timeout(25000),cache:"no-store"});
  if(response.status===504)return NextResponse.json({status:"SUBMISSION_STATUS_UNKNOWN",message:"Binance returned HTTP 504 after submission. Check your Square profile before retrying; the post may already exist.",retryable:false,postId:null,shareLink:null},{status:202});
  const raw=await response.text();let result:{code?:string;message?:string;data?:{id?:string|number;shareLink?:string}};
  try{result=JSON.parse(raw);}catch{return NextResponse.json({error:"BINANCE_INVALID_RESPONSE",httpStatus:response.status},{status:502});}
  if(!response.ok||result.code!=="000000")return NextResponse.json({error:result.code??"BINANCE_REQUEST_REJECTED",message:result.message??"Binance rejected the publish request."},{status:502});
  return NextResponse.json({status:"PUBLISHED",postId:result.data?.id??null,shareLink:result.data?.shareLink??null,contentType:title?"ARTICLE":"TEXT_POST"},{headers:{"Cache-Control":"no-store"}});
 }catch(e){const timeout=e instanceof Error&&e.name==="TimeoutError";return NextResponse.json({error:timeout?"BINANCE_TIMEOUT_STATUS_UNKNOWN":"BINANCE_REQUEST_FAILED",message:timeout?"Request timed out. Check Square before retrying to avoid a duplicate.":"Could not complete the Binance Square request.",retryable:false},{status:504});}
}
