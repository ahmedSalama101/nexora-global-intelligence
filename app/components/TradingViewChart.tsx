"use client";

import { useEffect, useRef } from "react";
import { Activity, ExternalLink } from "lucide-react";

interface TradingViewChartProps {
  symbol: string;
}

export default function TradingViewChart({ symbol }: TradingViewChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const normalized = symbol.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/USDT$/, "");
  const tradingViewSymbol = `BINANCE:${normalized || "BTC"}USDT`;

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    root.replaceChildren();

    const chart = document.createElement("div");
    chart.className = "tradingview-widget-container__widget";
    chart.style.width = "100%";
    chart.style.height = "calc(100% - 32px)";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.text = JSON.stringify({
      autosize: true,
      symbol: tradingViewSymbol,
      interval: "60",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      enable_publishing: false,
      allow_symbol_change: true,
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      calendar: false,
      details: false,
      hotlist: false,
      studies: ["STD;RSI", "STD;MACD"],
      support_host: "https://www.tradingview.com"
    });

    root.append(chart, script);
    return () => root.replaceChildren();
  }, [tradingViewSymbol]);

  return (
    <section className="panel tradingview-panel">
      <div className="panel-header tradingview-heading">
        <div>
          <div className="panel-kicker"><Activity size={13}/> TRADINGVIEW · DISPLAY-ONLY CHART</div>
          <h2>Technical market chart</h2>
          <p>{tradingViewSymbol} · 1 hour · RSI and MACD</p>
        </div>
        <a className="tradingview-source-link" href={`https://www.tradingview.com/chart/?symbol=${encodeURIComponent(tradingViewSymbol)}`} target="_blank" rel="noreferrer">
          Open TradingView <ExternalLink size={13}/>
        </a>
      </div>
      <div className="tradingview-chart-frame" ref={containerRef} aria-label={`TradingView chart for ${tradingViewSymbol}`} />
      <div className="tradingview-disclaimer">
        TradingView chart data is displayed for human viewing only. It is not ingested into NEXORA&apos;s AI, evidence correlation, risk scoring, or automated decision systems. Exchange observations shown elsewhere in NEXORA remain separately sourced.
      </div>
    </section>
  );
}
