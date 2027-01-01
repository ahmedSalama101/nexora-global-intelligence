"use client";
import {useEffect,useState} from "react";
type Props={adminToken:string};
type Result={status?:string;message?:string;postId?:string|number|null;shareLink?:string|null;error?:string};
export default function BinanceSquarePublisher({adminToken}:Props){
 const[configured,setConfigured]=useState<boolean|null>(null);const[apiKeyConfigured,setApiKeyConfigured]=useState(false);
 const[title,setTitle]=useState("");const[text,setText]=useState("");const[confirmed,setConfirmed]=useState(false);const[busy,setBusy]=useState(false);const[result,setResult]=useState<Result|null>(null);const[message,setMessage]=useState("");
 async function refresh(){try{const r=await fetch("/api/publishing/binance-square",{cache:"no-store"});const j=await r.json();setConfigured(Boolean(j.adminGateConfigured));setApiKeyConfigured(Boolean(j.apiKeyConfigured));}catch{setMessage("Unable to read publishing configuration.");}}
 useEffect(()=>{void refresh();},[]);
 async function publish(){if(!adminToken.trim()||!text.trim()||!confirmed||busy)return;setBusy(true);setMessage("");setResult(null);try{const r=await fetch("/api/publishing/binance-square",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+adminToken},body:JSON.stringify({title,text,confirmed:true})});const j=await r.json();if(r.status===202&&j.status==="SUBMISSION_STATUS_UNKNOWN"){setResult(j);return;}if(!r.ok){setMessage(j.message||j.error||"Publishing failed.");return;}setResult(j);setConfirmed(false);}catch{setMessage("Network error. Check Binance Square before retrying; the request may have reached the provider.");}finally{setBusy(false);}}
 return <section className="square-publisher">
  <div className="section-heading"><p className="eyebrow">EDITORIAL DISTRIBUTION</p><h2>Binance Square publishing</h2></div>
  <p className="intro">Use the same NEXORA admin token above. Binance credentials remain server-side. Every post requires explicit human confirmation.</p>
  <div className="square-config">{configured===null?"Checking configuration…":apiKeyConfigured?"Binance OpenAPI key is configured on the server.":"Missing server variable: BINANCE_SQUARE_OPENAPI_KEY."} <button className="button secondary" type="button" onClick={()=>void refresh()}>Refresh status</button></div>
  <div className="square-editor">
   <label>Article title <span>Optional · blank means short post</span><input value={title} maxLength={120} onChange={e=>setTitle(e.target.value)} placeholder="Article title"/></label>
   <label>Content<textarea value={text} maxLength={30000} rows={8} onChange={e=>setText(e.target.value)} placeholder="Paste the final reviewed content here. It is sent as entered."/></label>
   <small className="square-count">{text.length.toLocaleString()} / 30,000 characters</small>
   <label className="square-confirm"><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/> I reviewed this exact content and authorize submission to Binance Square.</label>
   <button className="button primary" type="button" disabled={busy||!adminToken.trim()||!apiKeyConfigured||!text.trim()||!confirmed} onClick={()=>void publish()}>{busy?"Submitting…":title.trim()?"Publish article":"Publish short post"}</button>
  </div>
  {message&&<p className="notice" role="alert">{message}</p>}
  {result?.status==="PUBLISHED"&&<p className="notice" role="status">Published successfully. {result.postId?"Post ID: "+result.postId:"No post ID returned."} {result.shareLink&&<a href={result.shareLink} target="_blank" rel="noreferrer">Open post ↗</a>}</p>}
  {result?.status==="SUBMISSION_STATUS_UNKNOWN"&&<p className="notice" role="alert">{result.message} Do not retry until you check your Square profile.</p>}
  <p className="intro">Initial release supports text-only posts and text-only articles. Image uploads, cover images, video, scheduling and durable publish history are not included yet.</p>
 </section>;
}
