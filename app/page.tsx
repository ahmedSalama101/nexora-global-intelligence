"use client";

import { useMemo, useState } from "react";
import DiscoverWorkspace from "@/app/components/DiscoverWorkspace";
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, Bookmark,
  ChevronDown, ChevronRight, CircleHelp, Command, Compass, Download,
  ExternalLink, Eye, FileText, Filter, Globe2, Layers3, LockKeyhole,
  Menu, MoreHorizontal, Plus, Search, Settings2, ShieldAlert, Sparkles,
  Target, TrendingUp, WalletCards, X, Zap
} from "lucide-react";

type Section = "Overview" | "Discover" | "Research" | "Market" | "Risk Center" | "Watchlists" | "Reports" | "AI Workspace" | "Editorial Studio" | "Settings";

const navigation: { label: Section; icon: typeof Activity; group: string }[] = [
  { label: "Overview", icon: Layers3, group: "WORKSPACE" },
  { label: "Discover", icon: Compass, group: "WORKSPACE" },
  { label: "Research", icon: Target, group: "WORKSPACE" },
  { label: "Market", icon: TrendingUp, group: "INTELLIGENCE" },
  { label: "Risk Center", icon: ShieldAlert, group: "INTELLIGENCE" },
  { label: "Watchlists", icon: Bookmark, group: "INTELLIGENCE" },
  { label: "Reports", icon: FileText, group: "OUTPUT" },
  { label: "AI Workspace", icon: Sparkles, group: "OUTPUT" },
  { label: "Editorial Studio", icon: WalletCards, group: "OUTPUT" },
  { label: "Settings", icon: Settings2, group: "SYSTEM" }
];

const market = [
  { symbol: "BTC", name: "Bitcoin", price: "$—", change: "—", direction: "flat", cap: "Not connected", spark: [24,28,25,34,31,38,35,43,40,47,44,51] },
  { symbol: "ETH", name: "Ethereum", price: "$—", change: "—", direction: "flat", cap: "Not connected", spark: [42,38,44,40,49,45,53,50,57,54,62,58] },
  { symbol: "SOL", name: "Solana", price: "$—", change: "—", direction: "flat", cap: "Not connected", spark: [28,34,31,39,36,43,40,47,44,52,49,56] },
  { symbol: "LINK", name: "Chainlink", price: "$—", change: "—", direction: "flat", cap: "Not connected", spark: [48,43,46,40,45,42,50,47,54,50,58,55] }
];

const events = [
  { type: "Research", title: "Research workspace is ready", detail: "Connect a source provider to begin evidence collection.", time: "System", tone: "violet" },
  { type: "Coverage", title: "Market data is not connected", detail: "No live prices or OHLC series are being displayed.", time: "System", tone: "amber" },
  { type: "Trust", title: "Evidence-first controls enabled", detail: "Unknown inputs remain unassessed, not zero-risk.", time: "System", tone: "green" }
];

function BrandMark() {
  return <div className="brand-mark" aria-hidden="true"><span /><span /><span /></div>;
}

function ThreeDIcon({ kind }: { kind: "radar" | "shield" | "nodes" }) {
  return <div className={`object-3d ${kind}`} aria-hidden="true">
    {kind === "radar" && <><i /><b /><em /></>}
    {kind === "shield" && <><i /><b /></>}
    {kind === "nodes" && <><i /><b /><em /><span /></>}
  </div>;
}

function Sparkline({ values, positive = true }: { values: number[]; positive?: boolean }) {
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${60 - v}`).join(" ");
  return <svg className="sparkline" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
    <polyline points={points} fill="none" stroke={positive ? "var(--nx-accent)" : "var(--nx-negative)"} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function PulseChart() {
  const values = [48, 45, 51, 47, 56, 52, 59, 54, 63, 60, 68, 64, 73, 69, 78, 74, 83, 79, 87, 82, 91, 86, 94, 90];
  const line = values.map((v, i) => `${(i / (values.length - 1)) * 720},${174 - v * 1.45}`).join(" ");
  const area = `0,174 ${line} 720,174`;
  return <div className="pulse-chart">
    <div className="chart-y-labels"><span>HIGH</span><span>MED</span><span>LOW</span></div>
    <svg viewBox="0 0 720 190" role="img" aria-label="Illustrative intelligence pulse chart; no live observations connected">
      <defs><linearGradient id="pulseFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#A78BFA" stopOpacity=".25"/><stop offset="100%" stopColor="#A78BFA" stopOpacity="0"/></linearGradient></defs>
      {[30,78,126,174].map(y => <line key={y} x1="0" x2="720" y1={y} y2={y} className="chart-grid" />)}
      <polygon points={area} fill="url(#pulseFill)" />
      <polyline points={line} fill="none" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="720" cy={174 - values[values.length - 1] * 1.45} r="4" fill="#C4B5FD" />
    </svg>
    <div className="chart-x-labels"><span>7D AGO</span><span>5D AGO</span><span>3D AGO</span><span>YESTERDAY</span><span>NOW</span></div>
  </div>;
}

function ScoreCard({ title, subtitle, icon, status }: { title: string; subtitle: string; icon: React.ReactNode; status: string }) {
  return <div className="score-card">
    <div className="score-top"><div className="score-icon">{icon}</div><span className="status-pill neutral">{status}</span></div>
    <div className="score-title">{title}</div><div className="score-subtitle">{subtitle}</div>
    <div className="score-bottom"><span className="score-na">Not assessed</span><span className="score-foot">Awaiting verified inputs</span></div>
  </div>;
}

export default function Home() {
  const [active, setActive] = useState<Section>("Overview");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const filteredNav = useMemo(() => navigation.filter(n => n.label.toLowerCase().includes(query.toLowerCase())), [query]);
  const activeMeta = navigation.find(n => n.label === active);

  function selectSection(section: Section) {
    setActive(section);
    setMobileOpen(false);
    if (section !== "Overview") setNotice(`${section} workspace foundation is queued for the next implementation slice.`);
    else setNotice("");
  }

  return <main className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand-lockup"><BrandMark /><div><strong>NEXORA</strong><small>GLOBAL INTELLIGENCE</small></div><button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={18}/></button></div>
      <div className="workspace-switch"><div className="workspace-avatar">N</div><div><b>Personal workspace</b><small>Explorer environment</small></div><ChevronDown size={14}/></div>
      <nav className="side-nav" aria-label="Main navigation">
        {["WORKSPACE","INTELLIGENCE","OUTPUT","SYSTEM"].map(group => <div className="nav-group" key={group}>
          <div className="nav-caption">{group}</div>
          {filteredNav.filter(item => item.group === group).map(item => {
            const Icon = item.icon;
            return <button key={item.label} onClick={() => selectSection(item.label)} className={`nav-item ${active === item.label ? "active" : ""}`}><Icon size={17} strokeWidth={1.8}/><span>{item.label}</span>{item.label === "Risk Center" && <i className="nav-dot"/>}</button>;
          })}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="usage-card"><div className="usage-head"><span>RESEARCH USAGE</span><span>0 / 5</span></div><div className="usage-track"><i/></div><small>Explorer plan · demo state</small></div>
        <button className="nav-item"><CircleHelp size={17}/><span>Help & documentation</span></button>
        <div className="profile-row"><div className="profile-avatar">AS</div><div><b>Workspace owner</b><small>Local preview</small></div><MoreHorizontal size={17}/></div>
      </div>
    </aside>

    <section className="main-column">
      <header className="topbar">
        <button className="icon-button menu-trigger" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={19}/></button>
        <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14}/><b>{active}</b></div>
        <div className="top-actions">
          <label className="global-search"><Search size={16}/><input aria-label="Search navigation" placeholder="Search workspace..." value={query} onChange={e => setQuery(e.target.value)}/><kbd><Command size={10}/> K</kbd></label>
          <span className="environment-pill"><i/> PREVIEW</span>
          <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice("No notifications yet.")}><Bell size={17}/><i/></button>
          <div className="top-avatar">AS</div>
        </div>
      </header>

      <div className="page-content">
        <div className="page-heading">
          <div><div className="eyebrow"><span className="eyebrow-line"/>{active === "Overview" ? "INTELLIGENCE OVERVIEW" : active.toUpperCase()}</div><h1>{active === "Overview" ? "Good evening, Researcher" : active}</h1><p>{active === "Overview" ? "A clear view of what matters across the digital asset ecosystem." : "Your NEXORA workspace, built around evidence, context, and independent assessment."}</p></div>
          <div className="heading-actions"><button className="button-secondary" onClick={() => setNotice("Export becomes available when a sourced research report exists.")}><Download size={15}/> Export</button><button className="button-primary" onClick={() => selectSection("Research")}><Plus size={16}/> New research <ArrowRight size={15}/></button></div>
        </div>

        {notice && <div className="notice-banner"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}

        <div className="system-banner"><div className="banner-icon"><LockKeyhole size={17}/></div><div><b>Preview environment · No live providers connected</b><span>Market figures and intelligence signals are intentionally withheld until verified data sources are configured.</span></div><span className="banner-state">DATA SAFE MODE</span></div>

        {active === "Discover" || active === "Research" ? <DiscoverWorkspace mode={active} /> : <>
        <section className="hero-grid">
          <article className="panel pulse-panel">
            <div className="panel-header"><div><div className="panel-kicker"><span className="live-indicator muted"/> NEXORA INTELLIGENCE</div><h2>Intelligence Pulse</h2><p>Cross-ecosystem signal activity</p></div><button className="icon-button" aria-label="More intelligence pulse options"><MoreHorizontal size={19}/></button></div>
            <div className="pulse-placeholder"><div className="pulse-empty-icon"><ThreeDIcon kind="radar"/></div><div><b>Awaiting verified observations</b><span>Connect research providers to populate the intelligence timeline.</span></div></div>
            <PulseChart/>
            <div className="chart-foot"><span><i className="legend-dot purple"/> Illustrative chart geometry</span><span>Not market data · No live feed</span></div>
          </article>
          <article className="panel featured-panel">
            <div className="featured-glow"/>
            <div className="panel-header"><div><div className="panel-kicker"><Sparkles size={13}/> INTELLIGENCE ENGINE</div><h2>Signal workspace</h2></div><span className="status-pill neutral">Standby</span></div>
            <div className="featured-object"><ThreeDIcon kind="nodes"/></div>
            <div className="featured-copy"><h3>Discover what others miss.</h3><p>NEXORA is ready to investigate material changes, verify the evidence, and challenge every thesis.</p></div>
            <div className="featured-meta"><span><i className="meta-dot"/> Discovery engine <b>Ready for setup</b></span><span><i className="meta-dot"/> Verification <b>Not connected</b></span></div>
            <button className="featured-action" onClick={() => selectSection("Discover")}>Explore discovery workspace <ArrowRight size={15}/></button>
          </article>
        </section>

        <section className="score-grid">
          <ScoreCard title="Opportunity assessment" subtitle="Independent opportunity dimensions" icon={<Target size={18}/>} status="Not assessed"/>
          <ScoreCard title="Risk assessment" subtitle="Independent risk dimensions" icon={<ShieldAlert size={18}/>} status="Not assessed"/>
          <article className="panel coverage-card"><div className="coverage-head"><span className="coverage-icon"><Globe2 size={17}/></span><span className="status-pill warning">Not connected</span></div><div className="coverage-label">SOURCE COVERAGE</div><div className="coverage-value">— <small>/ —</small></div><p>Provider coverage will appear after source configuration.</p><div className="coverage-link">Coverage diagnostics <ArrowRight size={14}/></div></article>
        </section>

        <section className="content-grid">
          <article className="panel market-panel">
            <div className="panel-header"><div><div className="panel-kicker">MARKET CONTEXT</div><h2>Market watch</h2><p>Reference assets · provider connection required</p></div><button className="text-action" onClick={() => setActive("Market")}>Open market <ArrowRight size={14}/></button></div>
            <div className="table-wrap"><table><thead><tr><th>ASSET</th><th>PRICE</th><th>24H</th><th>MARKET CAP</th><th>TREND</th><th/></tr></thead><tbody>{market.map(asset => <tr key={asset.symbol}><td><div className="asset-cell"><div className="asset-symbol">{asset.symbol.slice(0,1)}</div><div><b>{asset.name}</b><small>{asset.symbol}</small></div></div></td><td className="number-cell">{asset.price}</td><td className="number-cell muted-cell">{asset.change}</td><td className="muted-cell">{asset.cap}</td><td><div className="spark-wrap"><Sparkline values={asset.spark}/></div></td><td><button className={`row-save ${saved.includes(asset.symbol) ? "saved" : ""}`} aria-label={`Save ${asset.symbol} to watchlist`} onClick={() => setSaved(s => s.includes(asset.symbol) ? s.filter(x => x !== asset.symbol) : [...s, asset.symbol])}><Bookmark size={15} fill={saved.includes(asset.symbol) ? "currentColor" : "none"}/></button></td></tr>)}</tbody></table></div>
            <div className="panel-footer"><span>Prices hidden until a verified provider is connected.</span><button onClick={() => setActive("Watchlists")}>View watchlists <ArrowRight size={13}/></button></div>
          </article>
          <article className="panel activity-panel">
            <div className="panel-header"><div><div className="panel-kicker">SYSTEM ACTIVITY</div><h2>Intelligence feed</h2><p>Platform and evidence status</p></div><button className="icon-button" aria-label="Activity options"><MoreHorizontal size={18}/></button></div>
            <div className="activity-list">{events.map((event, i) => <div className="activity-item" key={event.title}><div className={`activity-icon ${event.tone}`}>{i === 0 ? <Activity size={15}/> : i === 1 ? <Globe2 size={15}/> : <LockKeyhole size={15}/>}</div><div className="activity-copy"><div className="activity-meta"><span>{event.type}</span><time>{event.time}</time></div><b>{event.title}</b><p>{event.detail}</p></div></div>)}</div>
            <button className="activity-link" onClick={() => setActive("AI Workspace")}>Open AI workspace <ArrowRight size={14}/></button>
          </article>
        </section>

        <section className="bottom-grid">
          <article className="panel discovery-panel"><div className="panel-header"><div><div className="panel-kicker">ECOSYSTEM SCANNING</div><h2>Discovery queue</h2><p>Emerging projects and material developments</p></div><span className="count-badge">0 candidates</span></div><div className="empty-state"><ThreeDIcon kind="radar"/><b>No candidates collected yet</b><span>Start a research run or connect discovery sources to build your queue.</span><button className="button-secondary" onClick={() => setActive("Discover")}>Open discovery <ArrowRight size={14}/></button></div></article>
          <article className="panel trust-panel"><div className="panel-header"><div><div className="panel-kicker">RESEARCH INTEGRITY</div><h2>Trust controls</h2><p>Evidence quality is part of every result</p></div><LockKeyhole size={17} className="trust-lock"/></div><div className="trust-list"><div><span><i className="check-dot"/> Source provenance</span><b>Required</b></div><div><span><i className="check-dot"/> Event & retrieval time</span><b>Required</b></div><div><span><i className="check-dot"/> Counter-thesis review</span><b>Required</b></div><div><span><i className="check-dot"/> Independent scores</span><b>Enforced</b></div></div><div className="trust-note"><ShieldAlert size={15}/> Missing evidence is shown as unknown, never as zero risk.</div></article>
        </section>

        </>}
        <footer className="page-footer"><span>© 2026 NEXORA Global Intelligence</span><span>Research infrastructure · Read-only by design</span><a href="https://github.com/ahmedSalama101/nexora-global-intelligence" target="_blank" rel="noreferrer">Repository <ExternalLink size={12}/></a></footer>
      </div>
    </section>
  </main>;
}