import { INTELLIGENCE_SOURCE_CATALOG } from "@/app/lib/intelligence/source-catalog";

export type CredentialAccessState = "PUBLIC_KEY_REQUIRED" | "PAID_PLAN_REQUIRED" | "USER_AUTH_REQUIRED" | "PRIVATE_PERMISSION_REQUIRED";

interface SourceCredentialDefinition {
  sourceId: string;
  sourceName: string;
  accessState: CredentialAccessState;
  envName: string;
}

/** Environment-variable names only. Secret values must never leave the server runtime. */
export const SOURCE_CREDENTIALS: SourceCredentialDefinition[] = [
  { sourceId: "coingecko", sourceName: "CoinGecko API", accessState: "PUBLIC_KEY_REQUIRED", envName: "COINGECKO_DEMO_API_KEY" },
  { sourceId: "coinmarketcap", sourceName: "CoinMarketCap API", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_COINMARKETCAP_CREDENTIAL" },
  { sourceId: "cryptocompare", sourceName: "CryptoCompare / CCData", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_CRYPTOCOMPARE_CREDENTIAL" },
  { sourceId: "kaiko", sourceName: "Kaiko", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_KAIKO_CREDENTIAL" },
  { sourceId: "amberdata", sourceName: "Amberdata", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_AMBERDATA_CREDENTIAL" },
  { sourceId: "blockworks-data", sourceName: "Blockworks Data", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_BLOCKWORKS_DATA_CREDENTIAL" },
  { sourceId: "geckoterminal", sourceName: "GeckoTerminal", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_GECKOTERMINAL_CREDENTIAL" },
  { sourceId: "dextools", sourceName: "DEXTools", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_DEXTOOLS_CREDENTIAL" },
  { sourceId: "tokenterminal", sourceName: "Token Terminal", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_TOKENTERMINAL_CREDENTIAL" },
  { sourceId: "etherscan", sourceName: "Etherscan API", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_ETHERSCAN_CREDENTIAL" },
  { sourceId: "solscan", sourceName: "Solscan", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_SOLSCAN_CREDENTIAL" },
  { sourceId: "tronscan", sourceName: "Tronscan", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_TRONSCAN_CREDENTIAL" },
  { sourceId: "blockchair", sourceName: "Blockchair", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_BLOCKCHAIR_CREDENTIAL" },
  { sourceId: "oklink", sourceName: "OKLink", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_OKLINK_CREDENTIAL" },
  { sourceId: "alchemy", sourceName: "Alchemy", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_ALCHEMY_CREDENTIAL" },
  { sourceId: "quicknode", sourceName: "QuickNode", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_QUICKNODE_CREDENTIAL" },
  { sourceId: "infura", sourceName: "Infura", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_INFURA_CREDENTIAL" },
  { sourceId: "dune", sourceName: "Dune", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_DUNE_CREDENTIAL" },
  { sourceId: "bitquery", sourceName: "Bitquery", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_BITQUERY_CREDENTIAL" },
  { sourceId: "goldrush", sourceName: "GoldRush (Covalent)", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_GOLDRUSH_CREDENTIAL" },
  { sourceId: "thegraph", sourceName: "The Graph", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_THEGRAPH_CREDENTIAL" },
  { sourceId: "tokenomist", sourceName: "Tokenomist", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_TOKENOMIST_CREDENTIAL" },
  { sourceId: "github", sourceName: "GitHub Public API", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_GITHUB_CREDENTIAL" },
  { sourceId: "gitlab", sourceName: "GitLab Public API", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_GITLAB_CREDENTIAL" },
  { sourceId: "chainalysis", sourceName: "Chainalysis", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_CHAINALYSIS_CREDENTIAL" },
  { sourceId: "trmlabs", sourceName: "TRM Labs", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_TRMLABS_CREDENTIAL" },
  { sourceId: "cryptopanic", sourceName: "CryptoPanic", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_CRYPTOPANIC_CREDENTIAL" },
  { sourceId: "reddit", sourceName: "Reddit Public Content", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_REDDIT_CREDENTIAL" },
  { sourceId: "x", sourceName: "X Public Posts", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_X_CREDENTIAL" },
  { sourceId: "discord", sourceName: "Public Discord Announcements", accessState: "USER_AUTH_REQUIRED", envName: "NEXORA_SOURCE_DISCORD_CREDENTIAL" },
  { sourceId: "telegram", sourceName: "Public Telegram Channels", accessState: "USER_AUTH_REQUIRED", envName: "NEXORA_SOURCE_TELEGRAM_CREDENTIAL" },
  { sourceId: "fred", sourceName: "FRED Economic Data", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_FRED_CREDENTIAL" },
  { sourceId: "crunchbase", sourceName: "Crunchbase", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_CRUNCHBASE_CREDENTIAL" },
  { sourceId: "pitchbook", sourceName: "PitchBook", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_PITCHBOOK_CREDENTIAL" },
  { sourceId: "opencorporates", sourceName: "OpenCorporates", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_OPENCORPORATES_CREDENTIAL" },
  { sourceId: "cloudflare-radar", sourceName: "Cloudflare Radar", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_CLOUDFLARE_RADAR_CREDENTIAL" },
  { sourceId: "coinapi", sourceName: "CoinAPI", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_COINAPI_CREDENTIAL" },
  { sourceId: "coindesk-data", sourceName: "CoinDesk Data", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_COINDESK_DATA_CREDENTIAL" },
  { sourceId: "cryptoquant", sourceName: "CryptoQuant", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_CRYPTOQUANT_CREDENTIAL" },
  { sourceId: "glassnode", sourceName: "Glassnode", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_GLASSNODE_CREDENTIAL" },
  { sourceId: "santiment", sourceName: "Santiment", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_SANTIMENT_CREDENTIAL" },
  { sourceId: "intotheblock", sourceName: "IntoTheBlock", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_INTOTHEBLOCK_CREDENTIAL" },
  { sourceId: "nansen", sourceName: "Nansen", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_NANSEN_CREDENTIAL" },
  { sourceId: "kalshi", sourceName: "Kalshi", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_KALSHI_CREDENTIAL" },
  { sourceId: "ankr", sourceName: "Ankr RPC", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_ANKR_CREDENTIAL" },
  { sourceId: "chainstack", sourceName: "Chainstack", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_CHAINSTACK_CREDENTIAL" },
  { sourceId: "tenderly", sourceName: "Tenderly", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_TENDERLY_CREDENTIAL" },
  { sourceId: "nodereal", sourceName: "NodeReal", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_NODEREAL_CREDENTIAL" },
  { sourceId: "getblock", sourceName: "GetBlock", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_GETBLOCK_CREDENTIAL" },
  { sourceId: "blastapi", sourceName: "BlastAPI", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_BLASTAPI_CREDENTIAL" },
  { sourceId: "bscscan", sourceName: "BscScan", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_BSCSCAN_CREDENTIAL" },
  { sourceId: "arbiscan", sourceName: "Arbiscan", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_ARBISCAN_CREDENTIAL" },
  { sourceId: "basescan", sourceName: "Basescan", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_BASESCAN_CREDENTIAL" },
  { sourceId: "polygonscan", sourceName: "PolygonScan", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_POLYGONSCAN_CREDENTIAL" },
  { sourceId: "bitcoin-core-rpc", sourceName: "Bitcoin Core RPC", accessState: "USER_AUTH_REQUIRED", envName: "NEXORA_SOURCE_BITCOIN_CORE_RPC_CREDENTIAL" },
  { sourceId: "goplus", sourceName: "GoPlus Security API", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_GOPLUS_CREDENTIAL" },
  { sourceId: "forta", sourceName: "Forta Network", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_FORTA_CREDENTIAL" },
  { sourceId: "hypernative", sourceName: "Hypernative", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_HYPERNATIVE_CREDENTIAL" },
  { sourceId: "elliptic", sourceName: "Elliptic", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_ELLIPTIC_CREDENTIAL" },
  { sourceId: "reservoir", sourceName: "Reservoir", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_RESERVOIR_CREDENTIAL" },
  { sourceId: "simplehash", sourceName: "SimpleHash", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_SIMPLEHASH_CREDENTIAL" },
  { sourceId: "nftscan", sourceName: "NFTScan", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_NFTSCAN_CREDENTIAL" },
  { sourceId: "magic-eden", sourceName: "Magic Eden", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_MAGIC_EDEN_CREDENTIAL" },
  { sourceId: "delphi-digital", sourceName: "Delphi Digital", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_DELPHI_DIGITAL_CREDENTIAL" },
  { sourceId: "farcaster", sourceName: "Farcaster", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_FARCASTER_CREDENTIAL" },
  { sourceId: "lens", sourceName: "Lens Protocol", accessState: "PUBLIC_KEY_REQUIRED", envName: "NEXORA_SOURCE_LENS_CREDENTIAL" },
  { sourceId: "dealroom", sourceName: "Dealroom", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_DEALROOM_CREDENTIAL" },
  { sourceId: "tracxn", sourceName: "Tracxn", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_TRACXN_CREDENTIAL" },
  { sourceId: "cbinsights", sourceName: "CB Insights", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_CBINSIGHTS_CREDENTIAL" },
  { sourceId: "linkedin", sourceName: "LinkedIn Public Company Pages", accessState: "USER_AUTH_REQUIRED", envName: "NEXORA_SOURCE_LINKEDIN_CREDENTIAL" },
  { sourceId: "tradingeconomics", sourceName: "Trading Economics", accessState: "PAID_PLAN_REQUIRED", envName: "NEXORA_SOURCE_TRADINGECONOMICS_CREDENTIAL" },
];

export function getSourceIntegrationReadiness() {
  const configured = new Set(SOURCE_CREDENTIALS.filter(item => Boolean(process.env[item.envName])).map(item => item.sourceId));
  const adapterIds = new Set(INTELLIGENCE_SOURCE_CATALOG.filter(item => item.integrationStatus === "ADAPTER_EXISTS").map(item => item.id));
  return {
    generatedAt: new Date().toISOString(),
    summary: {
      credentialRequired: SOURCE_CREDENTIALS.length,
      credentialsConfigured: configured.size,
      credentialsMissing: SOURCE_CREDENTIALS.length - configured.size,
      adaptersImplemented: adapterIds.size
    },
    sources: SOURCE_CREDENTIALS.map(item => ({
      sourceId: item.sourceId,
      sourceName: item.sourceName,
      accessState: item.accessState,
      envName: item.envName,
      credentialConfigured: configured.has(item.sourceId),
      integrationStatus: adapterIds.has(item.sourceId) ? "ADAPTER_EXISTS" : "NOT_INTEGRATED",
      note: item.accessState === "USER_AUTH_REQUIRED"
        ? "User authorization or provider-specific OAuth may be required; an environment token alone may not be sufficient."
        : item.accessState === "PAID_PLAN_REQUIRED"
          ? "A valid paid entitlement and commercial-use rights must be confirmed with the provider."
          : "A provider-issued credential is required; endpoint access and plan limits must be verified."
    }))
  };
}
