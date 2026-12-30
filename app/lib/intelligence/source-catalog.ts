export type IntelligenceDomain =
  | "MARKET_DATA" | "EXCHANGE_MARKETS" | "DERIVATIVES" | "ONCHAIN"
  | "DEFI_FUNDAMENTALS" | "TOKENOMICS" | "SECURITY" | "GOVERNANCE"
  | "DEVELOPMENT" | "NEWS_RESEARCH" | "SOCIAL" | "REGULATION"
  | "FUNDING_COMPANIES" | "IDENTITY_TEAMS" | "INFRASTRUCTURE" | "MACRO";

export type SourceAccessState =
  | "PUBLIC_NO_AUTH" | "PUBLIC_KEY_REQUIRED" | "PAID_PLAN_REQUIRED"
  | "USER_AUTH_REQUIRED" | "PRIVATE_PERMISSION_REQUIRED"
  | "NETWORK_RESTRICTED" | "RATE_LIMITED" | "TEMPORARILY_UNAVAILABLE"
  | "ENDPOINT_UNKNOWN" | "LICENSE_REVIEW_REQUIRED"
  | "DISCONTINUED";

export type SourceIntegrationStatus = "ADAPTER_EXISTS" | "NOT_INTEGRATED" | "PLANNED" | "DEPRECATED";
export type SourceHealthState = "NOT_CHECKED" | "HEALTHY" | "DEGRADED" | "UNAVAILABLE";

export type SourceKind =
  | "PRIMARY" | "EXCHANGE" | "AGGREGATOR" | "INDEXER"
  | "ANALYTICS" | "SECURITY_RESEARCH" | "MEDIA" | "SOCIAL"
  | "REGULATOR" | "COMMERCIAL_DATA" | "INFRASTRUCTURE";

export interface IntelligenceSource {
  id: string;
  name: string;
  canonicalUrl: string;
  documentationUrl?: string;
  domains: IntelligenceDomain[];
  dataTypes: string[];
  sourceKind: SourceKind;
  sourceFamily: string;
  accessState: SourceAccessState;
  integrationStatus: SourceIntegrationStatus;
  healthState: SourceHealthState;
  accessRequirements: string[];
  commercialUse: "ALLOWED" | "RESTRICTED" | "UNKNOWN" | "PROHIBITED";
  attributionRequirements: string[];
  geographicRestrictions: string[];
  adapterId?: string;
  integrationNote: string;
  primaryEvidence: boolean;
}

const source = (
  id: string, name: string, url: string, domains: IntelligenceDomain[],
  dataTypes: string[], sourceKind: SourceKind, sourceFamily: string,
  accessState: SourceAccessState, commercialUse: IntelligenceSource["commercialUse"],
  accessRequirements: string[], integrationNote: string,
  options: Partial<Pick<IntelligenceSource, "documentationUrl" | "attributionRequirements" | "geographicRestrictions" | "adapterId" | "primaryEvidence" | "integrationStatus" | "healthState">> = {}
): IntelligenceSource => ({
  id, name, canonicalUrl: url, domains, dataTypes, sourceKind, sourceFamily,
  accessState, commercialUse, accessRequirements, integrationNote,
  integrationStatus: options.integrationStatus ?? (options.adapterId ? "ADAPTER_EXISTS" : "NOT_INTEGRATED"),
  healthState: options.healthState ?? "NOT_CHECKED",
  attributionRequirements: options.attributionRequirements ?? ["Review current provider terms before commercial use."],
  geographicRestrictions: options.geographicRestrictions ?? [],
  primaryEvidence: options.primaryEvidence ?? false,
  ...options
});

/**
 * Curated source inventory. Catalogue presence is not a claim of connectivity.
 * Only entries with a tested adapter and successful health probe may become CONNECTED.
 */
export const INTELLIGENCE_SOURCE_CATALOG: IntelligenceSource[] = [
  // Aggregated market data
  source("coingecko", "CoinGecko API", "https://www.coingecko.com/en/api", ["MARKET_DATA","EXCHANGE_MARKETS","ONCHAIN"], ["asset metadata","spot prices","market cap","volume","historical OHLCV","DEX pools","token and wallet data"], "AGGREGATOR", "market-aggregator-coingecko", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["Demo or paid API key; plan-specific limits"], "Adapter exists; runtime key and health check are required.", { documentationUrl: "https://docs.coingecko.com/", adapterId: "coingecko", attributionRequirements: ["Follow plan-specific attribution and redistribution terms."] }),
  source("coinmarketcap", "CoinMarketCap API", "https://coinmarketcap.com/api/", ["MARKET_DATA","EXCHANGE_MARKETS","DERIVATIVES","TOKENOMICS"], ["quotes","listings","historical OHLCV","exchange metrics","DEX data","derivatives","token unlocks","RWA"], "AGGREGATOR", "market-aggregator-coinmarketcap", "PUBLIC_NO_AUTH", "RESTRICTED", ["Keyless public endpoints are limited; full API requires a plan and API key"], "Keyless public API is suitable for evaluation; confirm endpoint and commercial plan rights before production.", { documentationUrl: "https://coinmarketcap.com/api/documentation/" }),
  source("cryptocompare", "CryptoCompare / CCData", "https://www.cryptocompare.com/", ["MARKET_DATA","EXCHANGE_MARKETS","DERIVATIVES"], ["prices","historical data","exchange rates","order books","derivatives"], "COMMERCIAL_DATA", "market-data-cryptocompare", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key; higher limits and institutional datasets may require paid plans"], "Candidate integration; confirm product-level terms and endpoint coverage."),
  source("coinpaprika", "CoinPaprika API", "https://coinpaprika.com/api/", ["MARKET_DATA","EXCHANGE_MARKETS"], ["asset metadata","prices","tickers","historical OHLCV"], "AGGREGATOR", "market-aggregator-coinpaprika", "PUBLIC_NO_AUTH", "UNKNOWN", ["Check current rate limits and commercial terms"], "Candidate public API; validate current plan and data licensing.", { documentationUrl: "https://api.coinpaprika.com/" }),
  source("kaiko", "Kaiko", "https://www.kaiko.com/", ["MARKET_DATA","EXCHANGE_MARKETS","DERIVATIVES"], ["institutional market data","order books","trades","indices","derivatives"], "COMMERCIAL_DATA", "institutional-market-data-kaiko", "PAID_PLAN_REQUIRED", "RESTRICTED", ["Commercial subscription and entitlement"], "Institutional-grade candidate; no subscription or adapter assumed."),
  source("coin-metrics", "Coin Metrics", "https://coinmetrics.io/", ["MARKET_DATA","ONCHAIN","MACRO"], ["market data","network data","indices","reference rates"], "COMMERCIAL_DATA", "network-data-coinmetrics", "LICENSE_REVIEW_REQUIRED", "RESTRICTED", ["Community and paid data products have different access rights"], "Separate community data from licensed professional datasets."),
  source("amberdata", "Amberdata", "https://amberdata.io/", ["MARKET_DATA","ONCHAIN","DEFI_FUNDAMENTALS","DERIVATIVES"], ["market data","on-chain data","DeFi","derivatives","wallet intelligence"], "COMMERCIAL_DATA", "institutional-data-amberdata", "PAID_PLAN_REQUIRED", "RESTRICTED", ["Commercial API agreement"], "Enterprise data candidate; no access asserted."),
  source("blockworks-data", "Blockworks Data", "https://blockworks.co/data", ["MARKET_DATA","DEFI_FUNDAMENTALS","ONCHAIN"], ["protocol metrics","market data","DeFi metrics"], "COMMERCIAL_DATA", "institutional-data-blockworks", "PAID_PLAN_REQUIRED", "RESTRICTED", ["Product subscription and API entitlement"], "Commercial data candidate; verify product availability and license."),
  source("messari", "Messari", "https://messari.io/", ["MARKET_DATA","TOKENOMICS","GOVERNANCE","FUNDING_COMPANIES","NEWS_RESEARCH"], ["asset research","profiles","fundraising","tokenomics","governance"], "COMMERCIAL_DATA", "research-provider-messari", "LICENSE_REVIEW_REQUIRED", "RESTRICTED", ["API or research subscription may be required"], "Public research and paid datasets must be tracked separately."),
  // Exchange-native market data
  source("binance-spot", "Binance Spot API", "https://www.binance.com/", ["EXCHANGE_MARKETS","MARKET_DATA"], ["trades","klines","order book","ticker","exchange metadata"], "EXCHANGE", "exchange-binance", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public market endpoints; observe API limits and terms"], "Exchange-native data candidate; independent of third-party aggregators.", { documentationUrl: "https://developers.binance.com/docs/binance-spot-api-docs" }),
  source("binance-derivatives", "Binance Derivatives API", "https://www.binance.com/", ["DERIVATIVES","EXCHANGE_MARKETS"], ["funding rates","open interest","mark price","liquidations","futures klines"], "EXCHANGE", "exchange-binance", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public endpoints; product and regional availability varies"], "Separate derivatives feed; not yet integrated.", { documentationUrl: "https://developers.binance.com/docs/derivatives/usds-margined-futures/market-data/rest-api" }),
  source("coinbase-exchange", "Coinbase Exchange API", "https://www.coinbase.com/", ["EXCHANGE_MARKETS","MARKET_DATA"], ["trades","candles","order book","products","ticker"], "EXCHANGE", "exchange-coinbase", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public endpoints; respect rate limits and exchange terms"], "Exchange-native corroboration candidate.", { documentationUrl: "https://docs.cdp.coinbase.com/exchange/docs" }),
  source("kraken", "Kraken API", "https://www.kraken.com/", ["EXCHANGE_MARKETS","MARKET_DATA","DERIVATIVES"], ["ticker","OHLC","trades","order book","futures"], "EXCHANGE", "exchange-kraken", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public endpoints; futures API is a separate product"], "Independent exchange-native market source.", { documentationUrl: "https://docs.kraken.com/api/" }),
  source("okx", "OKX API", "https://www.okx.com/", ["EXCHANGE_MARKETS","MARKET_DATA","DERIVATIVES"], ["spot","candles","order book","funding","open interest","liquidations"], "EXCHANGE", "exchange-okx", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public endpoints; regional restrictions may apply"], "Independent exchange-native feed.", { documentationUrl: "https://www.okx.com/docs-v5/en/" }),
  source("bybit", "Bybit API", "https://www.bybit.com/", ["EXCHANGE_MARKETS","MARKET_DATA","DERIVATIVES"], ["spot","linear/inverse contracts","order book","funding","open interest"], "EXCHANGE", "exchange-bybit", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public endpoints; regional availability and terms apply"], "Independent exchange-native feed.", { documentationUrl: "https://bybit-exchange.github.io/docs/v5/intro" }),
  source("bitstamp", "Bitstamp API", "https://www.bitstamp.net/", ["EXCHANGE_MARKETS","MARKET_DATA"], ["ticker","order book","trades","OHLC"], "EXCHANGE", "exchange-bitstamp", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public endpoints; rate limits apply"], "Exchange-native source candidate.", { documentationUrl: "https://www.bitstamp.net/api/" }),
  source("kucoin", "KuCoin API", "https://www.kucoin.com/", ["EXCHANGE_MARKETS","MARKET_DATA","DERIVATIVES"], ["tickers","candles","order book","futures market"], "EXCHANGE", "exchange-kucoin", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public endpoints; rate limits apply"], "Exchange-native source candidate.", { documentationUrl: "https://www.kucoin.com/docs-new/" }),
  source("gateio", "Gate API", "https://www.gate.com/", ["EXCHANGE_MARKETS","MARKET_DATA","DERIVATIVES"], ["spot","futures","order book","trades"], "EXCHANGE", "exchange-gate", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public endpoints; rate limits and regional terms apply"], "Exchange-native source candidate.", { documentationUrl: "https://www.gate.com/docs/developers/apiv4/en/" }),
  source("deribit", "Deribit API", "https://www.deribit.com/", ["DERIVATIVES","EXCHANGE_MARKETS"], ["options","futures","volatility","open interest","order book"], "EXCHANGE", "exchange-deribit", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public market endpoints; account endpoints excluded"], "Specialist derivatives and options data.", { documentationUrl: "https://docs.deribit.com/" }),
  source("hyperliquid", "Hyperliquid API", "https://hyperliquid.xyz/", ["EXCHANGE_MARKETS","DERIVATIVES","ONCHAIN"], ["perpetual markets","funding","open interest","trades","order book"], "EXCHANGE", "exchange-hyperliquid", "PUBLIC_NO_AUTH", "RESTRICTED", ["Public API endpoints; verify current API terms"], "On-chain venue market data; distinguish venue data from independent chain evidence.", { documentationUrl: "https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api" }),
  // DEX and on-chain market discovery
  source("geckoterminal", "GeckoTerminal", "https://www.geckoterminal.com/", ["ONCHAIN","EXCHANGE_MARKETS","MARKET_DATA"], ["DEX pools","token prices","liquidity","trades","OHLCV"], "AGGREGATOR", "onchain-market-geckoterminal", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["Access through CoinGecko API plans; endpoint limits vary"], "DEX market aggregator; overlaps with CoinGecko origin and must not count as independent confirmation.", { documentationUrl: "https://docs.coingecko.com/" }),
  source("dexscreener", "DEX Screener API", "https://dexscreener.com/", ["ONCHAIN","EXCHANGE_MARKETS"], ["pairs","token profiles","liquidity","volume","price changes"], "AGGREGATOR", "onchain-market-dexscreener", "PUBLIC_NO_AUTH", "UNKNOWN", ["Public API; confirm current rate limits and commercial use terms"], "Discovery and cross-check source; verify API policy before commercial reliance.", { documentationUrl: "https://docs.dexscreener.com/api/reference" }),
  source("dextools", "DEXTools", "https://www.dextools.io/", ["ONCHAIN","EXCHANGE_MARKETS"], ["DEX pairs","pool analytics","token metrics"], "COMMERCIAL_DATA", "onchain-market-dextools", "PAID_PLAN_REQUIRED", "RESTRICTED", ["API subscription and plan entitlements"], "Commercial DEX analytics candidate."),
  // DeFi and protocol fundamentals
  source("defillama", "DefiLlama", "https://defillama.com/", ["DEFI_FUNDAMENTALS","ONCHAIN","MARKET_DATA"], ["TVL","protocol fees","revenue","DEX volumes","stablecoins","bridges","yields"], "ANALYTICS", "defi-analytics-defillama", "PUBLIC_NO_AUTH", "RESTRICTED", ["Endpoint-specific access and terms; some endpoints/products require paid API plans"], "High-priority adapter candidate; use current documented endpoints only.", { documentationUrl: "https://docs.llama.fi/" }),
  source("tokenterminal", "Token Terminal", "https://tokenterminal.com/", ["DEFI_FUNDAMENTALS","MARKET_DATA"], ["protocol financials","fees","revenue","users","valuation metrics"], "COMMERCIAL_DATA", "protocol-analytics-tokenterminal", "PAID_PLAN_REQUIRED", "RESTRICTED", ["Subscription/API entitlement"], "Standardized fundamentals candidate; no subscription assumed."),
  source("artemis", "Artemis", "https://artemis.xyz/", ["DEFI_FUNDAMENTALS","ONCHAIN","MARKET_DATA"], ["chain activity","stablecoins","developer activity","ecosystem metrics"], "COMMERCIAL_DATA", "chain-analytics-artemis", "LICENSE_REVIEW_REQUIRED", "RESTRICTED", ["API and dataset access subject to product terms"], "Chain and ecosystem analytics candidate."),
  source("growthepie", "growthepie", "https://www.growthepie.xyz/", ["ONCHAIN","DEFI_FUNDAMENTALS"], ["Ethereum L2 activity","fees","transactions","adoption"], "ANALYTICS", "ethereum-l2-analytics-growthepie", "PUBLIC_NO_AUTH", "UNKNOWN", ["Check dataset/API reuse terms"], "L2 ecosystem metrics candidate; validate API availability and license."),
  // Chain explorers, RPC and data platforms
  source("etherscan", "Etherscan API", "https://etherscan.io/", ["ONCHAIN"], ["transactions","logs","verified contracts","token transfers","account balances"], "INDEXER", "evm-explorer-etherscan", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key; chain coverage and rate limits depend on plan"], "Explorer-indexed evidence; use chain-specific source identifiers.", { documentationUrl: "https://docs.etherscan.io/" }),
  source("blockscout", "Blockscout", "https://www.blockscout.com/", ["ONCHAIN"], ["transactions","logs","verified contracts","token holders"], "INDEXER", "evm-explorer-blockscout", "PUBLIC_NO_AUTH", "UNKNOWN", ["Instance-specific API availability and rate limits"], "Open explorer software; each chain instance must be registered separately.", { documentationUrl: "https://docs.blockscout.com/" }),
  source("solscan", "Solscan", "https://solscan.io/", ["ONCHAIN"], ["Solana transactions","token accounts","holders","program activity"], "INDEXER", "solana-explorer-solscan", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API access and plan requirements"], "Solana explorer candidate; distinguish explorer indexing from RPC confirmation.", { documentationUrl: "https://docs.solscan.io/" }),
  source("tronscan", "Tronscan", "https://tronscan.org/", ["ONCHAIN"], ["TRON transactions","TRC20 transfers","accounts","contracts"], "INDEXER", "tron-explorer-tronscan", "PUBLIC_KEY_REQUIRED", "UNKNOWN", ["API key may be required for supported endpoints"], "TRON explorer candidate."),
  source("blockchair", "Blockchair", "https://blockchair.com/", ["ONCHAIN"], ["multi-chain transactions","blocks","addresses","analytics"], "INDEXER", "multi-chain-explorer-blockchair", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key and plan-specific quotas"], "Multi-chain explorer candidate."),
  source("oklink", "OKLink", "https://www.oklink.com/", ["ONCHAIN"], ["multi-chain explorer data","addresses","transactions","token transfers"], "INDEXER", "multi-chain-explorer-oklink", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key and plan entitlements"], "Multi-chain explorer candidate."),
  source("alchemy", "Alchemy", "https://www.alchemy.com/", ["ONCHAIN","INFRASTRUCTURE"], ["RPC","NFT APIs","token APIs","webhooks","enhanced transactions"], "INFRASTRUCTURE", "rpc-provider-alchemy", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key; chain and method coverage varies by plan"], "RPC/indexer infrastructure; upstream node and indexing dependencies must be recorded.", { documentationUrl: "https://www.alchemy.com/docs" }),
  source("quicknode", "QuickNode", "https://www.quicknode.com/", ["ONCHAIN","INFRASTRUCTURE"], ["multi-chain RPC","streams","webhooks","indexed data"], "INFRASTRUCTURE", "rpc-provider-quicknode", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["Endpoint credentials and plan quotas"], "RPC infrastructure candidate; no endpoint configured."),
  source("infura", "Infura", "https://www.infura.io/", ["ONCHAIN","INFRASTRUCTURE"], ["Ethereum and EVM RPC","IPFS","web3 infrastructure"], "INFRASTRUCTURE", "rpc-provider-infura", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["Project ID/API key and plan limits"], "RPC infrastructure candidate."),
  source("dune", "Dune", "https://dune.com/", ["ONCHAIN","DEFI_FUNDAMENTALS"], ["SQL analytics","decoded events","protocol dashboards","query results"], "ANALYTICS", "onchain-analytics-dune", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key; query execution consumes plan credits"], "Query-based analytics; preserve query ID, execution ID and query provenance.", { documentationUrl: "https://docs.dune.com/api-reference/overview/introduction" }),
  source("flipside", "Flipside", "https://flipsidecrypto.xyz/", ["ONCHAIN","DEFI_FUNDAMENTALS"], ["chain datasets","SQL analytics","protocol metrics"], "ANALYTICS", "onchain-analytics-flipside", "LICENSE_REVIEW_REQUIRED", "UNKNOWN", ["Confirm current API and dataset access model"], "Dataset availability and API terms must be revalidated before adapter work."),
  source("bitquery", "Bitquery", "https://bitquery.io/", ["ONCHAIN","DEFI_FUNDAMENTALS","MARKET_DATA"], ["multi-chain indexed data","DEX trades","token transfers","streaming"], "INDEXER", "onchain-indexer-bitquery", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key and subscription limits"], "Indexed data candidate; track source chain and indexed pipeline provenance.", { documentationUrl: "https://docs.bitquery.io/" }),
  source("goldrush", "GoldRush (Covalent)", "https://goldrush.dev/", ["ONCHAIN"], ["multi-chain balances","transactions","token holders","NFT data"], "INDEXER", "onchain-indexer-goldrush", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key and plan limits"], "Multi-chain indexing candidate.", { documentationUrl: "https://goldrush.dev/docs/" }),
  source("thegraph", "The Graph", "https://thegraph.com/", ["ONCHAIN","DEFI_FUNDAMENTALS"], ["subgraph data","protocol events","indexed entities"], "INDEXER", "onchain-indexer-thegraph", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["Gateway/API key; subgraph-specific availability"], "Subgraph data must record subgraph ID, deployment and indexing status.", { documentationUrl: "https://thegraph.com/docs/" }),
  source("subsquid", "Subsquid", "https://subsquid.io/", ["ONCHAIN","DEFI_FUNDAMENTALS"], ["custom indexed datasets","chain events","historical data"], "INDEXER", "onchain-indexer-subsquid", "LICENSE_REVIEW_REQUIRED", "UNKNOWN", ["Dataset-specific endpoint and terms"], "Custom indexer ecosystem candidate."),
  // Token supply, unlocks and vesting
  source("tokenomist", "Tokenomist", "https://tokenomist.ai/", ["TOKENOMICS"], ["token unlock schedules","vesting","allocation","supply events"], "COMMERCIAL_DATA", "tokenomics-tokenomist", "PAID_PLAN_REQUIRED", "RESTRICTED", ["Subscription/API entitlement"], "Specialist unlock data; compare against official vesting contracts and disclosures."),
  source("official-token-contracts", "Official Token & Vesting Contracts", "https://ethereum.org/en/developers/docs/smart-contracts/", ["TOKENOMICS","ONCHAIN"], ["total supply","mint/burn","vesting contract state","treasury balances"], "PRIMARY", "primary-onchain-contracts", "PUBLIC_NO_AUTH", "ALLOWED", ["Public chain RPC or explorer access"], "Primary on-chain evidence when contract identity and chain are verified.", { primaryEvidence: true }),
  // Governance and development
  source("snapshot", "Snapshot", "https://snapshot.org/", ["GOVERNANCE"], ["proposals","votes","voting power","spaces"], "PRIMARY", "governance-snapshot", "PUBLIC_NO_AUTH", "UNKNOWN", ["Public GraphQL/API access; confirm current terms"], "Governance proposal source; vote result does not prove on-chain execution.", { documentationUrl: "https://docs.snapshot.org/" }),
  source("tally", "Tally", "https://www.tally.xyz/", ["GOVERNANCE"], ["on-chain proposals","votes","delegation","execution"], "PRIMARY", "governance-tally", "PUBLIC_NO_AUTH", "UNKNOWN", ["Public interface/API availability varies"], "Governance data candidate; execution transactions should be independently checked."),
  source("github", "GitHub Public API", "https://github.com/", ["DEVELOPMENT","GOVERNANCE","SECURITY"], ["repositories","commits","releases","issues","security advisories"], "PRIMARY", "development-github", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["Unauthenticated public access is limited; token improves quotas"], "Public repository adapter candidate; private repositories require explicit authorization.", { documentationUrl: "https://docs.github.com/en/rest" }),
  source("gitlab", "GitLab Public API", "https://gitlab.com/", ["DEVELOPMENT","GOVERNANCE"], ["repositories","commits","releases","issues"], "PRIMARY", "development-gitlab", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["Public access varies; token for higher limits/private projects"], "Public project data candidate."),
  // Security and incident intelligence
  source("immunefi", "Immunefi", "https://immunefi.com/", ["SECURITY"], ["bug bounty programs","disclosures","security reports"], "SECURITY_RESEARCH", "security-disclosures-immunefi", "LICENSE_REVIEW_REQUIRED", "UNKNOWN", ["Public pages and program-specific disclosure restrictions"], "Use only publicly disclosed information; private bounty submissions are excluded."),
  source("certik", "CertiK", "https://www.certik.com/", ["SECURITY"], ["audits","security scores","alerts","project monitoring"], "SECURITY_RESEARCH", "security-research-certik", "LICENSE_REVIEW_REQUIRED", "RESTRICTED", ["Public report access; API and commercial use require review"], "Audit scope and report version must be captured; scores are not proof of safety."),
  source("slowmist", "SlowMist", "https://www.slowmist.com/", ["SECURITY"], ["incident reports","security research","threat alerts"], "SECURITY_RESEARCH", "security-research-slowmist", "PUBLIC_NO_AUTH", "UNKNOWN", ["Public reports; reuse and attribution terms to verify"], "Public security research candidate."),
  source("peckshield", "PeckShield", "https://peckshield.com/", ["SECURITY"], ["exploit alerts","incident analysis","security research"], "SECURITY_RESEARCH", "security-research-peckshield", "PUBLIC_NO_AUTH", "UNKNOWN", ["Public posts and reports; attribution required where applicable"], "Security lead source; corroborate incidents against primary evidence."),
  source("blocksec", "BlockSec", "https://blocksec.com/", ["SECURITY"], ["incident monitoring","exploit analysis","security tools"], "SECURITY_RESEARCH", "security-research-blocksec", "LICENSE_REVIEW_REQUIRED", "RESTRICTED", ["Commercial products and API access require agreement"], "Commercial threat-intelligence candidate."),
  source("chainalysis", "Chainalysis", "https://www.chainalysis.com/", ["SECURITY","REGULATION","ONCHAIN"], ["blockchain intelligence","risk indicators","investigations"], "COMMERCIAL_DATA", "blockchain-intelligence-chainalysis", "PAID_PLAN_REQUIRED", "RESTRICTED", ["Enterprise contract and authorized use"], "Proprietary intelligence; never imply access without contract."),
  source("trmlabs", "TRM Labs", "https://www.trmlabs.com/", ["SECURITY","REGULATION","ONCHAIN"], ["wallet risk","sanctions exposure","blockchain intelligence"], "COMMERCIAL_DATA", "blockchain-intelligence-trm", "PAID_PLAN_REQUIRED", "RESTRICTED", ["Enterprise contract and authorized use"], "Proprietary intelligence; no private data access assumed."),
  // News and social
  source("cryptopanic", "CryptoPanic", "https://cryptopanic.com/", ["NEWS_RESEARCH"], ["crypto headlines","news sentiment","asset-linked news"], "AGGREGATOR", "crypto-news-cryptopanic", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key and plan-specific limits"], "News discovery only; source articles remain the evidence of record."),
  source("rss-official", "Official Project & Exchange RSS Feeds", "https://www.rssboard.org/", ["NEWS_RESEARCH","GOVERNANCE","SECURITY"], ["announcements","release notes","incident updates"], "PRIMARY", "official-rss-feeds", "PUBLIC_NO_AUTH", "UNKNOWN", ["Feed availability and publisher reuse terms"], "Register each publisher feed separately with canonical URL and publication identity.", { primaryEvidence: true }),
  source("reddit", "Reddit Public Content", "https://www.reddit.com/", ["SOCIAL","NEWS_RESEARCH"], ["public posts","comments","community discussion"], "SOCIAL", "social-reddit", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API access and platform terms; private communities excluded"], "Sentiment and discovery signals only; never proof of technical claims."),
  source("x", "X Public Posts", "https://x.com/", ["SOCIAL","NEWS_RESEARCH"], ["public posts","announcements","engagement snapshots"], "SOCIAL", "social-x", "PAID_PLAN_REQUIRED", "RESTRICTED", ["API access tier and platform terms"], "Public API access is tiered; no scraping or access-control bypass."),
  source("discord", "Public Discord Announcements", "https://discord.com/", ["SOCIAL","NEWS_RESEARCH","GOVERNANCE"], ["public server announcements","community signals"], "SOCIAL", "social-discord", "USER_AUTH_REQUIRED", "RESTRICTED", ["Bot authorization and server permission; private channels excluded"], "Only authorized bot access to servers/channels; public-facing does not imply unrestricted API access."),
  source("telegram", "Public Telegram Channels", "https://telegram.org/", ["SOCIAL","NEWS_RESEARCH"], ["public channel posts","announcements"], "SOCIAL", "social-telegram", "USER_AUTH_REQUIRED", "RESTRICTED", ["Authorized client/bot access and platform terms"], "Only permitted public channel access; private chats and groups excluded."),
  // Regulation, filings and macro
  source("sec", "U.S. Securities and Exchange Commission", "https://www.sec.gov/", ["REGULATION","FUNDING_COMPANIES"], ["filings","enforcement releases","official statements"], "REGULATOR", "regulator-sec", "PUBLIC_NO_AUTH", "ALLOWED", ["Follow SEC fair-access policies and request limits"], "Primary regulatory and filing evidence.", { documentationUrl: "https://www.sec.gov/edgar/sec-api-documentation", primaryEvidence: true }),
  source("cftc", "U.S. CFTC", "https://www.cftc.gov/", ["REGULATION"], ["enforcement","orders","rulemaking","press releases"], "REGULATOR", "regulator-cftc", "PUBLIC_NO_AUTH", "ALLOWED", ["Public documents; observe site policies"], "Primary regulatory evidence.", { primaryEvidence: true }),
  source("esma", "European Securities and Markets Authority", "https://www.esma.europa.eu/", ["REGULATION"], ["MiCA materials","guidance","warnings","registers"], "REGULATOR", "regulator-esma", "PUBLIC_NO_AUTH", "ALLOWED", ["Public documents"], "Primary EU regulatory evidence.", { primaryEvidence: true }),
  source("fca", "UK Financial Conduct Authority", "https://www.fca.org.uk/", ["REGULATION"], ["registers","warnings","policy statements","enforcement"], "REGULATOR", "regulator-fca", "PUBLIC_NO_AUTH", "ALLOWED", ["Public documents"], "Primary UK regulatory evidence.", { primaryEvidence: true }),
  source("ofac", "U.S. OFAC Sanctions", "https://ofac.treasury.gov/", ["REGULATION","SECURITY"], ["sanctions lists","designations","advisories"], "REGULATOR", "regulator-ofac", "PUBLIC_NO_AUTH", "ALLOWED", ["Public data; apply legal context carefully"], "Primary sanctions data; do not infer identity from address labels alone.", { primaryEvidence: true }),
  source("federal-reserve", "Federal Reserve", "https://www.federalreserve.gov/", ["MACRO","REGULATION"], ["rates","policy statements","financial stability"], "REGULATOR", "macro-federal-reserve", "PUBLIC_NO_AUTH", "ALLOWED", ["Public releases"], "Primary macro source.", { primaryEvidence: true }),
  source("fred", "FRED Economic Data", "https://fred.stlouisfed.org/", ["MACRO"], ["interest rates","inflation","employment","financial series"], "PRIMARY", "macro-fred", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key for API access; review series-specific source terms"], "Macro time series; preserve series ID, units, frequency and revisions.", { documentationUrl: "https://fred.stlouisfed.org/docs/api/fred/" }),
  source("bls", "U.S. Bureau of Labor Statistics", "https://www.bls.gov/", ["MACRO"], ["inflation","employment","wages","producer prices"], "PRIMARY", "macro-bls", "PUBLIC_NO_AUTH", "ALLOWED", ["Public data and API policies"], "Primary official statistics.", { documentationUrl: "https://www.bls.gov/developers/", primaryEvidence: true }),
  source("eurostat", "Eurostat", "https://ec.europa.eu/eurostat", ["MACRO"], ["EU macroeconomic indicators","prices","employment"], "PRIMARY", "macro-eurostat", "PUBLIC_NO_AUTH", "ALLOWED", ["Dataset-specific metadata and reuse terms"], "Primary EU statistical data.", { documentationUrl: "https://ec.europa.eu/eurostat/web/user-guides/data-browser/api-data-access/api-introduction", primaryEvidence: true }),
  // Funding and corporate intelligence
  source("crunchbase", "Crunchbase", "https://www.crunchbase.com/", ["FUNDING_COMPANIES","IDENTITY_TEAMS"], ["funding rounds","investors","company profiles"], "COMMERCIAL_DATA", "company-data-crunchbase", "PAID_PLAN_REQUIRED", "RESTRICTED", ["Subscription/API entitlement"], "Commercial company data; public announcements remain preferred primary evidence."),
  source("pitchbook", "PitchBook", "https://pitchbook.com/", ["FUNDING_COMPANIES","IDENTITY_TEAMS"], ["private markets","funding","investors","company profiles"], "COMMERCIAL_DATA", "company-data-pitchbook", "PAID_PLAN_REQUIRED", "RESTRICTED", ["Enterprise subscription and license"], "Proprietary institutional dataset; no access assumed."),
  source("opencorporates", "OpenCorporates", "https://opencorporates.com/", ["FUNDING_COMPANIES","IDENTITY_TEAMS"], ["corporate registry records","officers","jurisdictional entity data"], "COMMERCIAL_DATA", "company-registry-opencorporates", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API key and plan-dependent terms"], "Entity registry aggregator; verify material facts against the official registry."),
  // Infrastructure health
  source("statuspage", "Public Status Pages", "https://www.atlassian.com/software/statuspage", ["INFRASTRUCTURE","SECURITY"], ["service incidents","uptime notices","maintenance"], "PRIMARY", "service-status-pages", "PUBLIC_NO_AUTH", "UNKNOWN", ["Register each vendor's official status page separately"], "Status-page declarations are primary for vendor-reported service health, not independent uptime measurement.", { primaryEvidence: true }),
  source("cloudflare-radar", "Cloudflare Radar", "https://radar.cloudflare.com/", ["INFRASTRUCTURE","MACRO"], ["internet traffic","outages","network trends"], "ANALYTICS", "internet-observability-cloudflare", "PUBLIC_KEY_REQUIRED", "RESTRICTED", ["API access and plan/terms review"], "Infrastructure context candidate; not a direct measure of chain availability.")
];

export function getSourceCatalog(filters: {
  domain?: IntelligenceDomain;
  accessState?: SourceAccessState;
  integrationStatus?: SourceIntegrationStatus;
  healthState?: SourceHealthState;
  query?: string;
} = {}): IntelligenceSource[] {
  const query = filters.query?.trim().toLowerCase();
  return INTELLIGENCE_SOURCE_CATALOG.filter(item => {
    if (filters.domain && !item.domains.includes(filters.domain)) return false;
    if (filters.accessState && item.accessState !== filters.accessState) return false;
    if (filters.integrationStatus && item.integrationStatus !== filters.integrationStatus) return false;
    if (filters.healthState && item.healthState !== filters.healthState) return false;
    if (query && ![item.name, item.id, ...item.dataTypes, ...item.domains].join(" ").toLowerCase().includes(query)) return false;
    return true;
  });
}

export function getSourceCatalogSummary() {
  const byAccessState = Object.fromEntries(
    [...new Set(INTELLIGENCE_SOURCE_CATALOG.map(item => item.accessState))]
      .map(state => [state, INTELLIGENCE_SOURCE_CATALOG.filter(item => item.accessState === state).length])
  ) as Partial<Record<SourceAccessState, number>>;
  const byIntegrationStatus = Object.fromEntries(
    [...new Set(INTELLIGENCE_SOURCE_CATALOG.map(item => item.integrationStatus))]
      .map(status => [status, INTELLIGENCE_SOURCE_CATALOG.filter(item => item.integrationStatus === status).length])
  ) as Partial<Record<SourceIntegrationStatus, number>>;
  const byHealthState = Object.fromEntries(
    [...new Set(INTELLIGENCE_SOURCE_CATALOG.map(item => item.healthState))]
      .map(state => [state, INTELLIGENCE_SOURCE_CATALOG.filter(item => item.healthState === state).length])
  ) as Partial<Record<SourceHealthState, number>>;
  const byDomain = Object.fromEntries(
    [...new Set(INTELLIGENCE_SOURCE_CATALOG.flatMap(item => item.domains))]
      .map(domain => [domain, INTELLIGENCE_SOURCE_CATALOG.filter(item => item.domains.includes(domain)).length])
  ) as Partial<Record<IntelligenceDomain, number>>;
  return {
    total: INTELLIGENCE_SOURCE_CATALOG.length,
    connected: INTELLIGENCE_SOURCE_CATALOG.filter(item => item.healthState === "HEALTHY").length,
    adaptersImplemented: INTELLIGENCE_SOURCE_CATALOG.filter(item => item.integrationStatus === "ADAPTER_EXISTS").length,
    integratedAdapters: [...new Set(INTELLIGENCE_SOURCE_CATALOG.flatMap(item => item.adapterId ? [item.adapterId] : []))],
    byAccessState,
    byIntegrationStatus,
    byHealthState,
    byDomain
  };
}
