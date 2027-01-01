"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, KeyRound, LockKeyhole, Send, ShieldCheck, TriangleAlert } from "lucide-react";

type Readiness = {
  configured?: boolean;
  apiKeyConfigured?: boolean;
  accessTokenConfigured?: boolean;
  status?: string;
  supportedContent?: string[];
  mediaPublishing?: string;
};
type PublishResult = {
  status?: string;
  message?: string;
  postId?: string | number | null;
  shareLink?: string | null;
  retryable?: boolean;
  error?: { code?: string; message?: string };
};

export default function BinanceSquareWorkspace() {
  const [readiness, setReadiness] = useState<Readiness | null>(null);
  const [accessToken, setAccessToken] = useState("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [result, setResult] = useState<PublishResult | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setChecking(true);
    try {
      const response = await fetch("/api/publishing/binance-square", { cache: "no-store" });
      const data = await response.json();
      setReadiness(data);
    } catch {
      setError("Could not read the publishing configuration.");
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function publishNow() {
    if (!accessToken.trim() || !text.trim() || !confirmed || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/publishing/binance-square", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken.trim()}` },
        body: JSON.stringify({ title: title.trim(), text, confirmed: true }),
      });
      const data = await response.json() as PublishResult;
      if (response.status === 202 && data.status === "SUBMISSION_STATUS_UNKNOWN") {
        setResult(data);
        return;
      }
      if (!response.ok) {
        setError(data.error?.message ?? "Publishing failed.");
        return;
      }
      setResult(data);
      setConfirmed(false);
    } catch {
      setError("Network error. Check Binance Square before retrying; the request may have reached the provider.");
    } finally {
      setLoading(false);
    }
  }

  return <section className="square-publishing-workspace">
    <div className="panel square-publishing-hero">
      <div className="panel-kicker"><Send size={13}/> EDITORIAL DISTRIBUTION</div>
      <h2>Binance Square publishing</h2>
      <p>Connect a server-side Binance Square OpenAPI key, review your content, and publish only after explicit confirmation.</p>
      <div className="square-publishing-status">
        <span className={readiness?.configured ? "square-status-dot ready" : "square-status-dot"} />
        <b>{checking ? "Checking configuration…" : readiness?.configured ? "Server credentials configured" : "Server configuration required"}</b>
        <button type="button" onClick={() => void refresh()}>Refresh status</button>
      </div>
      <div className="square-publishing-security"><ShieldCheck size={16}/><span>Binance API key stays in server environment variables. The access token is used only in this page session and is never saved in local storage.</span></div>
    </div>

    <div className="panel square-publishing-form">
      <div className="panel-header">
        <div><div className="panel-kicker"><KeyRound size={13}/> SECURE PUBLISHING</div><h3>New Square post</h3><p>Text posts and text-only articles are supported in this first release.</p></div>
        <span className="status-pill neutral">Human approval required</span>
      </div>
      <label className="square-field"><span>Publishing access token</span><input type="password" autoComplete="off" spellCheck={false} value={accessToken} onChange={event => setAccessToken(event.target.value)} placeholder="Enter NEXORA_PUBLISHING_TOKEN"/></label>
      <label className="square-field"><span>Article title <small>Optional · leave blank for a short post</small></span><input value={title} maxLength={120} onChange={event => setTitle(event.target.value)} placeholder="Add a title for long-form content"/></label>
      <label className="square-field"><span>Post content</span><textarea value={text} onChange={event => setText(event.target.value)} maxLength={30000} rows={9} placeholder="Paste the final Arabic or English post here. Content is sent as entered."/></label>
      <div className="square-character-count">{text.length.toLocaleString()} / 30,000 characters</div>
      <label className="square-approval"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)}/><span>I reviewed this exact content and authorize NEXORA to submit it to Binance Square.</span></label>
      <button type="button" className="button-primary square-publish-button" onClick={() => void publishNow()} disabled={loading || !readiness?.configured || !accessToken.trim() || !text.trim() || !confirmed}>
        <Send size={15}/>{loading ? "Submitting…" : title.trim() ? "Publish article" : "Publish post"}
      </button>
      {!readiness?.configured && !checking && <div className="square-configuration-help"><LockKeyhole size={15}/><span>Set <code>BINANCE_SQUARE_OPENAPI_KEY</code> and <code>NEXORA_PUBLISHING_TOKEN</code> in Vercel Project Settings → Environment Variables, then redeploy the preview.</span></div>}
      {error && <div className="square-publish-message error" role="alert"><TriangleAlert size={16}/><span>{error}</span></div>}
      {result?.status === "PUBLISHED" && <div className="square-publish-message success" role="status"><CheckCircle2 size={17}/><span>Published successfully. {result.postId ? `Post ID: ${result.postId}` : "Binance did not return a post ID."} {result.shareLink && <a href={result.shareLink} target="_blank" rel="noreferrer">Open post <ExternalLink size={12}/></a>}</span></div>}
      {result?.status === "SUBMISSION_STATUS_UNKNOWN" && <div className="square-publish-message warning" role="alert"><TriangleAlert size={17}/><span>{result.message} Do not click publish again until you check your profile.</span></div>}
    </div>
    <div className="square-publishing-limitations"><b>Current scope:</b> media uploads, image covers, video, scheduling, durable queue history, and multi-user account isolation are not implemented yet. This endpoint does not retry ambiguous submissions automatically.</div>
  </section>;
}
