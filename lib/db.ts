import {Pool} from "pg";
import {compileSql} from "@/lib/sql-template";
let pool:Pool|undefined;
function getPool():Pool {
  const connectionString=process.env.SUPABASE_DB_URL||process.env.DATABASE_URL||process.env.POSTGRES_URL;
  if(!connectionString)throw new Error("DATABASE_NOT_CONFIGURED");
  if(!pool){
    const ca=process.env.SUPABASE_DB_SSL_CA;
    pool=new Pool({connectionString,max:1,idleTimeoutMillis:10000,connectionTimeoutMillis:10000,ssl:ca?{ca,rejectUnauthorized:true}:{rejectUnauthorized:false}});
  }
  return pool;
}
export function getDb(){
  return async (strings:TemplateStringsArray,...values:unknown[])=>{
    const query=compileSql(strings,values);
    const result=await getPool().query(query.text,query.values);
    return result.rows;
  };
}
