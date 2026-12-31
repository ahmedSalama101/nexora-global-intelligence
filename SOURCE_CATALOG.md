# NEXORA Source Catalogue

**Catalogue edition:** 2026-12-31  
**Registry implementation:** `app/lib/intelligence/source-catalog.ts`  
**API:** `GET /api/sources`

This is the maintained source registry for NEXORA's crypto and cross-market intelligence scope. It intentionally includes public, key-gated, paid, permissioned, and license-restricted candidates. Presence in this catalogue does **not** mean an adapter exists, a provider is reachable, or NEXORA has a subscription. Runtime health remains `NOT_CHECKED` until a real probe succeeds.

**Coverage boundary:** no finite catalogue can guarantee every source on the internet, every private database, every chain-specific explorer, every project endpoint, or every future service. This registry is designed to be extensible and to discover new sources continuously. Private or paid sources are recorded as candidates without implying access.

## Registry snapshot

- Registered source records: **185**
- Implemented adapter IDs include `coingecko`, nine Spot/DEX market adapters, `defillama`, and three isolated derivatives adapters (`binance-derivatives`, `bybit-derivatives`, `okx-derivatives`). CoinGecko requires its server-side API key; public endpoints remain subject to provider limits and terms. Runtime health is request-specific and is not automatically persisted into the catalogue.
- Duplicate IDs detected: **0** (none)
- Every record has a canonical URL, source family, domain coverage, access state, integration state, health state, and commercial-use/attribution metadata.

## Source inventory by intelligence domain

### DeFi, protocol fundamentals and RWA

- [Amberdata](https://amberdata.io/) — `PAID_PLAN_REQUIRED`; registry ID `amberdata`.
- [Artemis](https://artemis.xyz/) — `LICENSE_REVIEW_REQUIRED`; registry ID `artemis`.
- [Balancer](https://docs.balancer.fi/) — `PUBLIC_NO_AUTH`; registry ID `balancer`.
- [Bankless](https://www.bankless.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `bankless`.
- [Binance Research](https://www.binance.com/en/research) — `PUBLIC_NO_AUTH`; registry ID `binance-research`.
- [Bitquery](https://bitquery.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `bitquery`.
- [Blockworks Data](https://blockworks.co/data) — `PAID_PLAN_REQUIRED`; registry ID `blockworks-data`.
- [Blockworks Research & News](https://blockworks.co/) — `LICENSE_REVIEW_REQUIRED`; registry ID `blockworks-media`.
- [Circle Transparency](https://www.circle.com/transparency) — `PUBLIC_NO_AUTH`; registry ID `circle-transparency`.
- [Curve Finance](https://docs.curve.finance/) — `PUBLIC_NO_AUTH`; registry ID `curve`.
- [DefiLlama](https://defillama.com/) — `PUBLIC_NO_AUTH`; registry ID `defillama`.
- [Delphi Digital](https://delphidigital.io/) — `PAID_PLAN_REQUIRED`; registry ID `delphi-digital`.
- [Drift Protocol](https://docs.drift.trade/) — `PUBLIC_NO_AUTH`; registry ID `drift`.
- [Dune](https://dune.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `dune`.
- [Flipside](https://flipsidecrypto.xyz/) — `LICENSE_REVIEW_REQUIRED`; registry ID `flipside`.
- [GMX](https://gmx.io/) — `PUBLIC_NO_AUTH`; registry ID `gmx`.
- [growthepie](https://www.growthepie.xyz/) — `PUBLIC_NO_AUTH`; registry ID `growthepie`.
- [IntoTheBlock](https://www.intotheblock.com/) — `PAID_PLAN_REQUIRED`; registry ID `intotheblock`.
- [Jupiter](https://dev.jup.ag/) — `PUBLIC_NO_AUTH`; registry ID `jupiter`.
- [Nansen](https://www.nansen.ai/) — `PAID_PLAN_REQUIRED`; registry ID `nansen`.
- [Orca](https://docs.orca.so/) — `PUBLIC_NO_AUTH`; registry ID `orca`.
- [PancakeSwap](https://docs.pancakeswap.finance/) — `PUBLIC_NO_AUTH`; registry ID `pancakeswap`.
- [Raydium](https://docs.raydium.io/) — `PUBLIC_NO_AUTH`; registry ID `raydium`.
- [RWA.xyz](https://www.rwa.xyz/) — `LICENSE_REVIEW_REQUIRED`; registry ID `rwa-xyz`.
- [Subsquid](https://subsquid.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `subsquid`.
- [Tether Transparency](https://tether.to/en/transparency/) — `PUBLIC_NO_AUTH`; registry ID `tether-transparency`.
- [The Block](https://www.theblock.co/) — `LICENSE_REVIEW_REQUIRED`; registry ID `theblock`.
- [The Graph](https://thegraph.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `thegraph`.
- [Token Terminal](https://tokenterminal.com/) — `PAID_PLAN_REQUIRED`; registry ID `tokenterminal`.
- [Uniswap Protocol](https://docs.uniswap.org/) — `PUBLIC_NO_AUTH`; registry ID `uniswap`.

### Derivatives and prediction markets

- [Aevo](https://docs.aevo.xyz/) — `PUBLIC_NO_AUTH`; registry ID `aevo`.
- [Amberdata](https://amberdata.io/) — `PAID_PLAN_REQUIRED`; registry ID `amberdata`.
- [Binance Derivatives API](https://www.binance.com/) — `PUBLIC_NO_AUTH`; registry ID `binance-derivatives`.
- [Bitfinex API](https://docs.bitfinex.com/) — `PUBLIC_NO_AUTH`; registry ID `bitfinex`.
- [Bitget API](https://www.bitget.com/api-doc/) — `PUBLIC_NO_AUTH`; registry ID `bitget`.
- [BitMEX API](https://www.bitmex.com/app/apiOverview) — `PUBLIC_NO_AUTH`; registry ID `bitmex`.
- [Bybit API](https://www.bybit.com/) — `PUBLIC_NO_AUTH`; registry ID `bybit`.
- [Cboe Global Markets](https://www.cboe.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `cboe`.
- [CME Group](https://www.cmegroup.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `cme`.
- [CoinAPI](https://www.coinapi.io/) — `PAID_PLAN_REQUIRED`; registry ID `coinapi`.
- [CoinDesk Data](https://data.coindesk.com/) — `PAID_PLAN_REQUIRED`; registry ID `coindesk-data`.
- [CoinMarketCap API](https://coinmarketcap.com/api/) — `PUBLIC_KEY_REQUIRED`; registry ID `coinmarketcap`.
- [Crypto.com Exchange API](https://exchange-docs.crypto.com/) — `PUBLIC_NO_AUTH`; registry ID `cryptocom-exchange`.
- [CryptoCompare / CCData](https://www.cryptocompare.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `cryptocompare`.
- [CryptoQuant](https://cryptoquant.com/) — `PAID_PLAN_REQUIRED`; registry ID `cryptoquant`.
- [Deribit API](https://www.deribit.com/) — `PUBLIC_NO_AUTH`; registry ID `deribit`.
- [Drift Protocol](https://docs.drift.trade/) — `PUBLIC_NO_AUTH`; registry ID `drift`.
- [dYdX Chain](https://docs.dydx.exchange/) — `PUBLIC_NO_AUTH`; registry ID `dydx`.
- [Gate API](https://www.gate.com/) — `PUBLIC_NO_AUTH`; registry ID `gateio`.
- [GMX](https://gmx.io/) — `PUBLIC_NO_AUTH`; registry ID `gmx`.
- [HTX API](https://www.htx.com/en-us/opend/newApiPages/) — `PUBLIC_NO_AUTH`; registry ID `htx`.
- [Hyperliquid API](https://hyperliquid.xyz/) — `PUBLIC_NO_AUTH`; registry ID `hyperliquid`.
- [Kaiko](https://www.kaiko.com/) — `PAID_PLAN_REQUIRED`; registry ID `kaiko`.
- [Kraken API](https://www.kraken.com/) — `PUBLIC_NO_AUTH`; registry ID `kraken`.
- [KuCoin API](https://www.kucoin.com/) — `PUBLIC_NO_AUTH`; registry ID `kucoin`.
- [MEXC API](https://www.mexc.com/api-docs/) — `PUBLIC_NO_AUTH`; registry ID `mexc`.
- [OKX API](https://www.okx.com/) — `PUBLIC_NO_AUTH`; registry ID `okx`.
- [Phemex API](https://phemex-docs.github.io/) — `PUBLIC_NO_AUTH`; registry ID `phemex`.

### Development and engineering

- [Code4rena](https://code4rena.com/) — `PUBLIC_NO_AUTH`; registry ID `code4rena`.
- [Commonwealth](https://commonwealth.im/) — `PUBLIC_NO_AUTH`; registry ID `commonwealth`.
- [GitHub Public API](https://github.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `github`.
- [GitLab Public API](https://gitlab.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `gitlab`.
- [OpenZeppelin](https://www.openzeppelin.com/) — `PUBLIC_NO_AUTH`; registry ID `openzeppelin`.
- [Tenderly](https://tenderly.co/) — `PUBLIC_KEY_REQUIRED`; registry ID `tenderly`.
- [Trail of Bits](https://www.trailofbits.com/) — `PUBLIC_NO_AUTH`; registry ID `trail-of-bits`.

### Centralized and decentralized venues

- [Aevo](https://docs.aevo.xyz/) — `PUBLIC_NO_AUTH`; registry ID `aevo`.
- [Balancer](https://docs.balancer.fi/) — `PUBLIC_NO_AUTH`; registry ID `balancer`.
- [Binance Derivatives API](https://www.binance.com/) — `PUBLIC_NO_AUTH`; registry ID `binance-derivatives`.
- [Binance Spot API](https://www.binance.com/) — `PUBLIC_NO_AUTH`; registry ID `binance-spot`.
- [Bitfinex API](https://docs.bitfinex.com/) — `PUBLIC_NO_AUTH`; registry ID `bitfinex`.
- [Bitget API](https://www.bitget.com/api-doc/) — `PUBLIC_NO_AUTH`; registry ID `bitget`.
- [BitMEX API](https://www.bitmex.com/app/apiOverview) — `PUBLIC_NO_AUTH`; registry ID `bitmex`.
- [Bitstamp API](https://www.bitstamp.net/) — `PUBLIC_NO_AUTH`; registry ID `bitstamp`.
- [Bybit API](https://www.bybit.com/) — `PUBLIC_NO_AUTH`; registry ID `bybit`.
- [CoinAPI](https://www.coinapi.io/) — `PAID_PLAN_REQUIRED`; registry ID `coinapi`.
- [Coinbase Exchange API](https://www.coinbase.com/) — `PUBLIC_NO_AUTH`; registry ID `coinbase-exchange`.
- [CoinGecko API](https://www.coingecko.com/en/api) — `PUBLIC_KEY_REQUIRED`; registry ID `coingecko`.
- [CoinMarketCap API](https://coinmarketcap.com/api/) — `PUBLIC_KEY_REQUIRED`; registry ID `coinmarketcap`.
- [CoinPaprika API](https://coinpaprika.com/api/) — `PUBLIC_NO_AUTH`; registry ID `coinpaprika`.
- [Crypto.com Exchange API](https://exchange-docs.crypto.com/) — `PUBLIC_NO_AUTH`; registry ID `cryptocom-exchange`.
- [CryptoCompare / CCData](https://www.cryptocompare.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `cryptocompare`.
- [Curve Finance](https://docs.curve.finance/) — `PUBLIC_NO_AUTH`; registry ID `curve`.
- [Deribit API](https://www.deribit.com/) — `PUBLIC_NO_AUTH`; registry ID `deribit`.
- [DEX Screener API](https://dexscreener.com/) — `PUBLIC_NO_AUTH`; registry ID `dexscreener`.
- [DEXTools](https://www.dextools.io/) — `PAID_PLAN_REQUIRED`; registry ID `dextools`.
- [dYdX Chain](https://docs.dydx.exchange/) — `PUBLIC_NO_AUTH`; registry ID `dydx`.
- [Gate API](https://www.gate.com/) — `PUBLIC_NO_AUTH`; registry ID `gateio`.
- [GeckoTerminal](https://www.geckoterminal.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `geckoterminal`.
- [Gemini API](https://docs.gemini.com/) — `PUBLIC_NO_AUTH`; registry ID `gemini`.
- [HTX API](https://www.htx.com/en-us/opend/newApiPages/) — `PUBLIC_NO_AUTH`; registry ID `htx`.
- [Hyperliquid API](https://hyperliquid.xyz/) — `PUBLIC_NO_AUTH`; registry ID `hyperliquid`.
- [Jupiter](https://dev.jup.ag/) — `PUBLIC_NO_AUTH`; registry ID `jupiter`.
- [Kaiko](https://www.kaiko.com/) — `PAID_PLAN_REQUIRED`; registry ID `kaiko`.
- [Kraken API](https://www.kraken.com/) — `PUBLIC_NO_AUTH`; registry ID `kraken`.
- [KuCoin API](https://www.kucoin.com/) — `PUBLIC_NO_AUTH`; registry ID `kucoin`.
- [MEXC API](https://www.mexc.com/api-docs/) — `PUBLIC_NO_AUTH`; registry ID `mexc`.
- [OKX API](https://www.okx.com/) — `PUBLIC_NO_AUTH`; registry ID `okx`.
- [Orca](https://docs.orca.so/) — `PUBLIC_NO_AUTH`; registry ID `orca`.
- [PancakeSwap](https://docs.pancakeswap.finance/) — `PUBLIC_NO_AUTH`; registry ID `pancakeswap`.
- [Phemex API](https://phemex-docs.github.io/) — `PUBLIC_NO_AUTH`; registry ID `phemex`.
- [Poloniex API](https://api-docs.poloniex.com/) — `PUBLIC_NO_AUTH`; registry ID `poloniex`.
- [Raydium](https://docs.raydium.io/) — `PUBLIC_NO_AUTH`; registry ID `raydium`.
- [Uniswap Protocol](https://docs.uniswap.org/) — `PUBLIC_NO_AUTH`; registry ID `uniswap`.
- [WhiteBIT API](https://docs.whitebit.com/) — `PUBLIC_NO_AUTH`; registry ID `whitebit`.

### Funding and company intelligence

- [Blockworks Research & News](https://blockworks.co/) — `LICENSE_REVIEW_REQUIRED`; registry ID `blockworks-media`.
- [CB Insights](https://www.cbinsights.com/) — `PAID_PLAN_REQUIRED`; registry ID `cbinsights`.
- [CoinDesk](https://www.coindesk.com/) — `PUBLIC_NO_AUTH`; registry ID `coindesk-news`.
- [Crunchbase](https://www.crunchbase.com/) — `PAID_PLAN_REQUIRED`; registry ID `crunchbase`.
- [CryptoRank](https://cryptorank.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `cryptorank`.
- [Dealroom](https://dealroom.co/) — `PAID_PLAN_REQUIRED`; registry ID `dealroom`.
- [DL News](https://www.dlnews.com/) — `PUBLIC_NO_AUTH`; registry ID `dlnews`.
- [ICO Drops](https://icodrops.com/) — `PUBLIC_NO_AUTH`; registry ID `icodrops`.
- [LinkedIn Public Company Pages](https://www.linkedin.com/) — `USER_AUTH_REQUIRED`; registry ID `linkedin`.
- [Messari](https://messari.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `messari`.
- [OpenCorporates](https://opencorporates.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `opencorporates`.
- [PitchBook](https://pitchbook.com/) — `PAID_PLAN_REQUIRED`; registry ID `pitchbook`.
- [RootData](https://www.rootdata.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `rootdata`.
- [The Block](https://www.theblock.co/) — `LICENSE_REVIEW_REQUIRED`; registry ID `theblock`.
- [Tracxn](https://tracxn.com/) — `PAID_PLAN_REQUIRED`; registry ID `tracxn`.
- [U.S. Securities and Exchange Commission](https://www.sec.gov/) — `PUBLIC_NO_AUTH`; registry ID `sec`.

### Governance

- [Agora Governance](https://www.agora.xyz/) — `PUBLIC_NO_AUTH`; registry ID `agora`.
- [Boardroom](https://boardroom.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `boardroom`.
- [Commonwealth](https://commonwealth.im/) — `PUBLIC_NO_AUTH`; registry ID `commonwealth`.
- [GitHub Public API](https://github.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `github`.
- [GitLab Public API](https://gitlab.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `gitlab`.
- [Messari](https://messari.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `messari`.
- [Official Project & Exchange RSS Feeds](https://www.rssboard.org/) — `PUBLIC_NO_AUTH`; registry ID `rss-official`.
- [Public Discord Announcements](https://discord.com/) — `USER_AUTH_REQUIRED`; registry ID `discord`.
- [Snapshot](https://snapshot.org/) — `PUBLIC_NO_AUTH`; registry ID `snapshot`.
- [Tally](https://www.tally.xyz/) — `PUBLIC_NO_AUTH`; registry ID `tally`.

### Teams and identity context

- [CB Insights](https://www.cbinsights.com/) — `PAID_PLAN_REQUIRED`; registry ID `cbinsights`.
- [Crunchbase](https://www.crunchbase.com/) — `PAID_PLAN_REQUIRED`; registry ID `crunchbase`.
- [Dealroom](https://dealroom.co/) — `PAID_PLAN_REQUIRED`; registry ID `dealroom`.
- [LinkedIn Public Company Pages](https://www.linkedin.com/) — `USER_AUTH_REQUIRED`; registry ID `linkedin`.
- [OpenCorporates](https://opencorporates.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `opencorporates`.
- [PitchBook](https://pitchbook.com/) — `PAID_PLAN_REQUIRED`; registry ID `pitchbook`.
- [RootData](https://www.rootdata.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `rootdata`.
- [Tracxn](https://tracxn.com/) — `PAID_PLAN_REQUIRED`; registry ID `tracxn`.

### Infrastructure and network health

- [Alchemy](https://www.alchemy.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `alchemy`.
- [Ankr RPC](https://www.ankr.com/rpc/) — `PUBLIC_KEY_REQUIRED`; registry ID `ankr`.
- [Bitcoin Core RPC](https://bitcoincore.org/en/doc/) — `USER_AUTH_REQUIRED`; registry ID `bitcoin-core-rpc`.
- [BlastAPI](https://blastapi.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `blastapi`.
- [Chainstack](https://chainstack.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `chainstack`.
- [Cloudflare Radar](https://radar.cloudflare.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `cloudflare-radar`.
- [Ethereum Execution JSON-RPC](https://ethereum.org/en/developers/docs/apis/json-rpc/) — `PUBLIC_NO_AUTH`; registry ID `ethereum-json-rpc`.
- [Forta Network](https://forta.org/) — `PUBLIC_KEY_REQUIRED`; registry ID `forta`.
- [GetBlock](https://getblock.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `getblock`.
- [Infura](https://www.infura.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `infura`.
- [L2BEAT](https://l2beat.com/) — `PUBLIC_NO_AUTH`; registry ID `l2beat`.
- [Lava Network RPC](https://www.lavanet.xyz/) — `PUBLIC_NO_AUTH`; registry ID `lava-network`.
- [NodeReal](https://nodereal.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `nodereal`.
- [Public Status Pages](https://www.atlassian.com/software/statuspage) — `PUBLIC_NO_AUTH`; registry ID `statuspage`.
- [QuickNode](https://www.quicknode.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `quicknode`.
- [Solana Foundation RPC Docs](https://solana.com/docs/rpc) — `PUBLIC_NO_AUTH`; registry ID `solana-rpc`.

### Macro and traditional markets

- [Bank of England](https://www.bankofengland.co.uk/) — `PUBLIC_NO_AUTH`; registry ID `bank-of-england`.
- [Cboe Global Markets](https://www.cboe.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `cboe`.
- [Cloudflare Radar](https://radar.cloudflare.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `cloudflare-radar`.
- [CME Group](https://www.cmegroup.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `cme`.
- [Coin Metrics](https://coinmetrics.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `coin-metrics`.
- [European Central Bank](https://www.ecb.europa.eu/) — `PUBLIC_NO_AUTH`; registry ID `ecb`.
- [Eurostat](https://ec.europa.eu/eurostat) — `PUBLIC_NO_AUTH`; registry ID `eurostat`.
- [Federal Reserve](https://www.federalreserve.gov/) — `PUBLIC_NO_AUTH`; registry ID `federal-reserve`.
- [Federal Reserve Bank of New York](https://www.newyorkfed.org/) — `PUBLIC_NO_AUTH`; registry ID `ny-fed`.
- [FRED Economic Data](https://fred.stlouisfed.org/) — `PUBLIC_KEY_REQUIRED`; registry ID `fred`.
- [International Monetary Fund](https://www.imf.org/) — `PUBLIC_NO_AUTH`; registry ID `imf`.
- [Kalshi](https://docs.kalshi.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `kalshi`.
- [OECD Data](https://data.oecd.org/) — `PUBLIC_NO_AUTH`; registry ID `oecd`.
- [Trading Economics](https://tradingeconomics.com/) — `PAID_PLAN_REQUIRED`; registry ID `tradingeconomics`.
- [U.S. Bureau of Labor Statistics](https://www.bls.gov/) — `PUBLIC_NO_AUTH`; registry ID `bls`.
- [U.S. Treasury](https://home.treasury.gov/) — `PUBLIC_NO_AUTH`; registry ID `treasury-us`.
- [World Bank Data](https://data.worldbank.org/) — `PUBLIC_NO_AUTH`; registry ID `world-bank`.

### Market data and institutional analytics

- [Amberdata](https://amberdata.io/) — `PAID_PLAN_REQUIRED`; registry ID `amberdata`.
- [Artemis](https://artemis.xyz/) — `LICENSE_REVIEW_REQUIRED`; registry ID `artemis`.
- [Binance Spot API](https://www.binance.com/) — `PUBLIC_NO_AUTH`; registry ID `binance-spot`.
- [Bitfinex API](https://docs.bitfinex.com/) — `PUBLIC_NO_AUTH`; registry ID `bitfinex`.
- [Bitget API](https://www.bitget.com/api-doc/) — `PUBLIC_NO_AUTH`; registry ID `bitget`.
- [Bitquery](https://bitquery.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `bitquery`.
- [Bitstamp API](https://www.bitstamp.net/) — `PUBLIC_NO_AUTH`; registry ID `bitstamp`.
- [Blockworks Data](https://blockworks.co/data) — `PAID_PLAN_REQUIRED`; registry ID `blockworks-data`.
- [Bybit API](https://www.bybit.com/) — `PUBLIC_NO_AUTH`; registry ID `bybit`.
- [Cboe Global Markets](https://www.cboe.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `cboe`.
- [CME Group](https://www.cmegroup.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `cme`.
- [Coin Metrics](https://coinmetrics.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `coin-metrics`.
- [CoinAPI](https://www.coinapi.io/) — `PAID_PLAN_REQUIRED`; registry ID `coinapi`.
- [Coinbase Exchange API](https://www.coinbase.com/) — `PUBLIC_NO_AUTH`; registry ID `coinbase-exchange`.
- [Coinbase Institutional Research](https://www.coinbase.com/institutional/research-insights) — `PUBLIC_NO_AUTH`; registry ID `coinbase-institutional`.
- [CoinDesk Data](https://data.coindesk.com/) — `PAID_PLAN_REQUIRED`; registry ID `coindesk-data`.
- [CoinGecko API](https://www.coingecko.com/en/api) — `PUBLIC_KEY_REQUIRED`; registry ID `coingecko`.
- [CoinMarketCap API](https://coinmarketcap.com/api/) — `PUBLIC_KEY_REQUIRED`; registry ID `coinmarketcap`.
- [CoinPaprika API](https://coinpaprika.com/api/) — `PUBLIC_NO_AUTH`; registry ID `coinpaprika`.
- [Crypto.com Exchange API](https://exchange-docs.crypto.com/) — `PUBLIC_NO_AUTH`; registry ID `cryptocom-exchange`.
- [CryptoCompare / CCData](https://www.cryptocompare.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `cryptocompare`.
- [CryptoQuant](https://cryptoquant.com/) — `PAID_PLAN_REQUIRED`; registry ID `cryptoquant`.
- [CryptoRank](https://cryptorank.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `cryptorank`.
- [DefiLlama](https://defillama.com/) — `PUBLIC_NO_AUTH`; registry ID `defillama`.
- [Federal Reserve Bank of New York](https://www.newyorkfed.org/) — `PUBLIC_NO_AUTH`; registry ID `ny-fed`.
- [Galaxy Research](https://www.galaxy.com/insights/research/) — `PUBLIC_NO_AUTH`; registry ID `galaxy-research`.
- [Gate API](https://www.gate.com/) — `PUBLIC_NO_AUTH`; registry ID `gateio`.
- [GeckoTerminal](https://www.geckoterminal.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `geckoterminal`.
- [Gemini API](https://docs.gemini.com/) — `PUBLIC_NO_AUTH`; registry ID `gemini`.
- [Glassnode](https://glassnode.com/) — `PAID_PLAN_REQUIRED`; registry ID `glassnode`.
- [HTX API](https://www.htx.com/en-us/opend/newApiPages/) — `PUBLIC_NO_AUTH`; registry ID `htx`.
- [IntoTheBlock](https://www.intotheblock.com/) — `PAID_PLAN_REQUIRED`; registry ID `intotheblock`.
- [Kaiko](https://www.kaiko.com/) — `PAID_PLAN_REQUIRED`; registry ID `kaiko`.
- [Kalshi](https://docs.kalshi.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `kalshi`.
- [Kraken API](https://www.kraken.com/) — `PUBLIC_NO_AUTH`; registry ID `kraken`.
- [KuCoin API](https://www.kucoin.com/) — `PUBLIC_NO_AUTH`; registry ID `kucoin`.
- [Magic Eden](https://docs.magiceden.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `magic-eden`.
- [Messari](https://messari.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `messari`.
- [MEXC API](https://www.mexc.com/api-docs/) — `PUBLIC_NO_AUTH`; registry ID `mexc`.
- [NFTScan](https://www.nftscan.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `nftscan`.
- [OKX API](https://www.okx.com/) — `PUBLIC_NO_AUTH`; registry ID `okx`.
- [Phemex API](https://phemex-docs.github.io/) — `PUBLIC_NO_AUTH`; registry ID `phemex`.
- [Poloniex API](https://api-docs.poloniex.com/) — `PUBLIC_NO_AUTH`; registry ID `poloniex`.
- [Polymarket](https://docs.polymarket.com/) — `PUBLIC_NO_AUTH`; registry ID `polymarket`.
- [Reservoir](https://reservoir.tools/) — `PUBLIC_KEY_REQUIRED`; registry ID `reservoir`.
- [RWA.xyz](https://www.rwa.xyz/) — `LICENSE_REVIEW_REQUIRED`; registry ID `rwa-xyz`.
- [Santiment](https://santiment.net/) — `PAID_PLAN_REQUIRED`; registry ID `santiment`.
- [SimpleHash](https://simplehash.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `simplehash`.
- [Token Terminal](https://tokenterminal.com/) — `PAID_PLAN_REQUIRED`; registry ID `tokenterminal`.
- [TokenInsight](https://tokeninsight.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `tokeninsight`.
- [WhiteBIT API](https://docs.whitebit.com/) — `PUBLIC_NO_AUTH`; registry ID `whitebit`.

### News and research

- [Bankless](https://www.bankless.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `bankless`.
- [Binance Research](https://www.binance.com/en/research) — `PUBLIC_NO_AUTH`; registry ID `binance-research`.
- [Blockworks Research & News](https://blockworks.co/) — `LICENSE_REVIEW_REQUIRED`; registry ID `blockworks-media`.
- [Coinbase Institutional Research](https://www.coinbase.com/institutional/research-insights) — `PUBLIC_NO_AUTH`; registry ID `coinbase-institutional`.
- [CoinDesk](https://www.coindesk.com/) — `PUBLIC_NO_AUTH`; registry ID `coindesk-news`.
- [Cointelegraph](https://cointelegraph.com/) — `PUBLIC_NO_AUTH`; registry ID `cointelegraph`.
- [CryptoPanic](https://cryptopanic.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `cryptopanic`.
- [Decrypt](https://decrypt.co/) — `PUBLIC_NO_AUTH`; registry ID `decrypt`.
- [Delphi Digital](https://delphidigital.io/) — `PAID_PLAN_REQUIRED`; registry ID `delphi-digital`.
- [DL News](https://www.dlnews.com/) — `PUBLIC_NO_AUTH`; registry ID `dlnews`.
- [Farcaster](https://docs.farcaster.xyz/) — `PUBLIC_KEY_REQUIRED`; registry ID `farcaster`.
- [Galaxy Research](https://www.galaxy.com/insights/research/) — `PUBLIC_NO_AUTH`; registry ID `galaxy-research`.
- [ICO Drops](https://icodrops.com/) — `PUBLIC_NO_AUTH`; registry ID `icodrops`.
- [Kalshi](https://docs.kalshi.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `kalshi`.
- [Lens Protocol](https://docs.lens.xyz/) — `PUBLIC_KEY_REQUIRED`; registry ID `lens`.
- [Lookonchain](https://lookonchain.com/) — `PUBLIC_NO_AUTH`; registry ID `lookonchain`.
- [Messari](https://messari.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `messari`.
- [Mirror](https://mirror.xyz/) — `PUBLIC_NO_AUTH`; registry ID `mirror`.
- [Official Project & Exchange RSS Feeds](https://www.rssboard.org/) — `PUBLIC_NO_AUTH`; registry ID `rss-official`.
- [Paragraph](https://paragraph.xyz/) — `PUBLIC_NO_AUTH`; registry ID `paragraph`.
- [Polymarket](https://docs.polymarket.com/) — `PUBLIC_NO_AUTH`; registry ID `polymarket`.
- [Public Discord Announcements](https://discord.com/) — `USER_AUTH_REQUIRED`; registry ID `discord`.
- [Public Telegram Channels](https://telegram.org/) — `USER_AUTH_REQUIRED`; registry ID `telegram`.
- [Reddit Public Content](https://www.reddit.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `reddit`.
- [RootData](https://www.rootdata.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `rootdata`.
- [The Block](https://www.theblock.co/) — `LICENSE_REVIEW_REQUIRED`; registry ID `theblock`.
- [TokenInsight](https://tokeninsight.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `tokeninsight`.
- [Unchained](https://unchainedcrypto.com/) — `PUBLIC_NO_AUTH`; registry ID `unchained`.
- [X Public Posts](https://x.com/) — `PAID_PLAN_REQUIRED`; registry ID `x`.

### Blockchain, on-chain and NFT data

- [Alchemy](https://www.alchemy.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `alchemy`.
- [Amberdata](https://amberdata.io/) — `PAID_PLAN_REQUIRED`; registry ID `amberdata`.
- [Ankr RPC](https://www.ankr.com/rpc/) — `PUBLIC_KEY_REQUIRED`; registry ID `ankr`.
- [Arbiscan](https://arbiscan.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `arbiscan`.
- [Arkham Intelligence](https://arkhamintelligence.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `arkham`.
- [Artemis](https://artemis.xyz/) — `LICENSE_REVIEW_REQUIRED`; registry ID `artemis`.
- [Balancer](https://docs.balancer.fi/) — `PUBLIC_NO_AUTH`; registry ID `balancer`.
- [Basescan](https://basescan.org/) — `PUBLIC_KEY_REQUIRED`; registry ID `basescan`.
- [Bitcoin Core RPC](https://bitcoincore.org/en/doc/) — `USER_AUTH_REQUIRED`; registry ID `bitcoin-core-rpc`.
- [Bitquery](https://bitquery.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `bitquery`.
- [BlastAPI](https://blastapi.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `blastapi`.
- [Blockchair](https://blockchair.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `blockchair`.
- [Blockscout](https://www.blockscout.com/) — `PUBLIC_NO_AUTH`; registry ID `blockscout`.
- [Blockworks Data](https://blockworks.co/data) — `PAID_PLAN_REQUIRED`; registry ID `blockworks-data`.
- [BscScan](https://bscscan.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `bscscan`.
- [Bubblemaps](https://bubblemaps.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `bubblemaps`.
- [Chainalysis](https://www.chainalysis.com/) — `PAID_PLAN_REQUIRED`; registry ID `chainalysis`.
- [Chainstack](https://chainstack.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `chainstack`.
- [Coin Metrics](https://coinmetrics.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `coin-metrics`.
- [CoinGecko API](https://www.coingecko.com/en/api) — `PUBLIC_KEY_REQUIRED`; registry ID `coingecko`.
- [CryptoQuant](https://cryptoquant.com/) — `PAID_PLAN_REQUIRED`; registry ID `cryptoquant`.
- [Curve Finance](https://docs.curve.finance/) — `PUBLIC_NO_AUTH`; registry ID `curve`.
- [DefiLlama](https://defillama.com/) — `PUBLIC_NO_AUTH`; registry ID `defillama`.
- [DEX Screener API](https://dexscreener.com/) — `PUBLIC_NO_AUTH`; registry ID `dexscreener`.
- [DEXTools](https://www.dextools.io/) — `PAID_PLAN_REQUIRED`; registry ID `dextools`.
- [Drift Protocol](https://docs.drift.trade/) — `PUBLIC_NO_AUTH`; registry ID `drift`.
- [Dune](https://dune.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `dune`.
- [dYdX Chain](https://docs.dydx.exchange/) — `PUBLIC_NO_AUTH`; registry ID `dydx`.
- [Elliptic](https://www.elliptic.co/) — `PAID_PLAN_REQUIRED`; registry ID `elliptic`.
- [Ethereum Execution JSON-RPC](https://ethereum.org/en/developers/docs/apis/json-rpc/) — `PUBLIC_NO_AUTH`; registry ID `ethereum-json-rpc`.
- [Etherscan API](https://etherscan.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `etherscan`.
- [Flipside](https://flipsidecrypto.xyz/) — `LICENSE_REVIEW_REQUIRED`; registry ID `flipside`.
- [Forta Network](https://forta.org/) — `PUBLIC_KEY_REQUIRED`; registry ID `forta`.
- [GeckoTerminal](https://www.geckoterminal.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `geckoterminal`.
- [GetBlock](https://getblock.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `getblock`.
- [Glassnode](https://glassnode.com/) — `PAID_PLAN_REQUIRED`; registry ID `glassnode`.
- [GMX](https://gmx.io/) — `PUBLIC_NO_AUTH`; registry ID `gmx`.
- [GoldRush (Covalent)](https://goldrush.dev/) — `PUBLIC_KEY_REQUIRED`; registry ID `goldrush`.
- [GoPlus Security API](https://gopluslabs.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `goplus`.
- [growthepie](https://www.growthepie.xyz/) — `PUBLIC_NO_AUTH`; registry ID `growthepie`.
- [Honeypot.is](https://honeypot.is/) — `PUBLIC_NO_AUTH`; registry ID `honeypot-is`.
- [Hyperliquid API](https://hyperliquid.xyz/) — `PUBLIC_NO_AUTH`; registry ID `hyperliquid`.
- [Hypernative](https://www.hypernative.io/) — `PAID_PLAN_REQUIRED`; registry ID `hypernative`.
- [Infura](https://www.infura.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `infura`.
- [IntoTheBlock](https://www.intotheblock.com/) — `PAID_PLAN_REQUIRED`; registry ID `intotheblock`.
- [Jupiter](https://dev.jup.ag/) — `PUBLIC_NO_AUTH`; registry ID `jupiter`.
- [L2BEAT](https://l2beat.com/) — `PUBLIC_NO_AUTH`; registry ID `l2beat`.
- [Lava Network RPC](https://www.lavanet.xyz/) — `PUBLIC_NO_AUTH`; registry ID `lava-network`.
- [Lens Protocol](https://docs.lens.xyz/) — `PUBLIC_KEY_REQUIRED`; registry ID `lens`.
- [Lookonchain](https://lookonchain.com/) — `PUBLIC_NO_AUTH`; registry ID `lookonchain`.
- [Magic Eden](https://docs.magiceden.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `magic-eden`.
- [Nansen](https://www.nansen.ai/) — `PAID_PLAN_REQUIRED`; registry ID `nansen`.
- [NFTScan](https://www.nftscan.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `nftscan`.
- [NodeReal](https://nodereal.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `nodereal`.
- [Official Token & Vesting Contracts](https://ethereum.org/en/developers/docs/smart-contracts/) — `PUBLIC_NO_AUTH`; registry ID `official-token-contracts`.
- [OKLink](https://www.oklink.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `oklink`.
- [Orca](https://docs.orca.so/) — `PUBLIC_NO_AUTH`; registry ID `orca`.
- [PancakeSwap](https://docs.pancakeswap.finance/) — `PUBLIC_NO_AUTH`; registry ID `pancakeswap`.
- [PolygonScan](https://polygonscan.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `polygonscan`.
- [Polymarket](https://docs.polymarket.com/) — `PUBLIC_NO_AUTH`; registry ID `polymarket`.
- [QuickNode](https://www.quicknode.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `quicknode`.
- [Raydium](https://docs.raydium.io/) — `PUBLIC_NO_AUTH`; registry ID `raydium`.
- [Reservoir](https://reservoir.tools/) — `PUBLIC_KEY_REQUIRED`; registry ID `reservoir`.
- [Routescan](https://routescan.io/) — `PUBLIC_NO_AUTH`; registry ID `routescan`.
- [Santiment](https://santiment.net/) — `PAID_PLAN_REQUIRED`; registry ID `santiment`.
- [SimpleHash](https://simplehash.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `simplehash`.
- [Solana Foundation RPC Docs](https://solana.com/docs/rpc) — `PUBLIC_NO_AUTH`; registry ID `solana-rpc`.
- [Solscan](https://solscan.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `solscan`.
- [Subsquid](https://subsquid.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `subsquid`.
- [Tenderly](https://tenderly.co/) — `PUBLIC_KEY_REQUIRED`; registry ID `tenderly`.
- [The Graph](https://thegraph.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `thegraph`.
- [TRM Labs](https://www.trmlabs.com/) — `PAID_PLAN_REQUIRED`; registry ID `trmlabs`.
- [Tronscan](https://tronscan.org/) — `PUBLIC_KEY_REQUIRED`; registry ID `tronscan`.
- [Uniswap Protocol](https://docs.uniswap.org/) — `PUBLIC_NO_AUTH`; registry ID `uniswap`.

### Regulation and legal

- [Bank of England](https://www.bankofengland.co.uk/) — `PUBLIC_NO_AUTH`; registry ID `bank-of-england`.
- [Chainalysis](https://www.chainalysis.com/) — `PAID_PLAN_REQUIRED`; registry ID `chainalysis`.
- [Circle Transparency](https://www.circle.com/transparency) — `PUBLIC_NO_AUTH`; registry ID `circle-transparency`.
- [Coinbase Institutional Research](https://www.coinbase.com/institutional/research-insights) — `PUBLIC_NO_AUTH`; registry ID `coinbase-institutional`.
- [CoinDesk](https://www.coindesk.com/) — `PUBLIC_NO_AUTH`; registry ID `coindesk-news`.
- [DL News](https://www.dlnews.com/) — `PUBLIC_NO_AUTH`; registry ID `dlnews`.
- [Elliptic](https://www.elliptic.co/) — `PAID_PLAN_REQUIRED`; registry ID `elliptic`.
- [European Central Bank](https://www.ecb.europa.eu/) — `PUBLIC_NO_AUTH`; registry ID `ecb`.
- [European Securities and Markets Authority](https://www.esma.europa.eu/) — `PUBLIC_NO_AUTH`; registry ID `esma`.
- [Federal Reserve](https://www.federalreserve.gov/) — `PUBLIC_NO_AUTH`; registry ID `federal-reserve`.
- [FINRA](https://www.finra.org/) — `PUBLIC_NO_AUTH`; registry ID `finra`.
- [Galaxy Research](https://www.galaxy.com/insights/research/) — `PUBLIC_NO_AUTH`; registry ID `galaxy-research`.
- [International Monetary Fund](https://www.imf.org/) — `PUBLIC_NO_AUTH`; registry ID `imf`.
- [Tether Transparency](https://tether.to/en/transparency/) — `PUBLIC_NO_AUTH`; registry ID `tether-transparency`.
- [TRM Labs](https://www.trmlabs.com/) — `PAID_PLAN_REQUIRED`; registry ID `trmlabs`.
- [U.S. CFTC](https://www.cftc.gov/) — `PUBLIC_NO_AUTH`; registry ID `cftc`.
- [U.S. OFAC Sanctions](https://ofac.treasury.gov/) — `PUBLIC_NO_AUTH`; registry ID `ofac`.
- [U.S. Office of the Comptroller of the Currency](https://www.occ.gov/) — `PUBLIC_NO_AUTH`; registry ID `occ`.
- [U.S. Securities and Exchange Commission](https://www.sec.gov/) — `PUBLIC_NO_AUTH`; registry ID `sec`.
- [U.S. Treasury](https://home.treasury.gov/) — `PUBLIC_NO_AUTH`; registry ID `treasury-us`.
- [UK Financial Conduct Authority](https://www.fca.org.uk/) — `PUBLIC_NO_AUTH`; registry ID `fca`.

### Security, audits and threat intelligence

- [Arkham Intelligence](https://arkhamintelligence.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `arkham`.
- [BlockSec](https://blocksec.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `blocksec`.
- [Bubblemaps](https://bubblemaps.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `bubblemaps`.
- [CertiK](https://www.certik.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `certik`.
- [Chainalysis](https://www.chainalysis.com/) — `PAID_PLAN_REQUIRED`; registry ID `chainalysis`.
- [Code4rena](https://code4rena.com/) — `PUBLIC_NO_AUTH`; registry ID `code4rena`.
- [Elliptic](https://www.elliptic.co/) — `PAID_PLAN_REQUIRED`; registry ID `elliptic`.
- [Forta Network](https://forta.org/) — `PUBLIC_KEY_REQUIRED`; registry ID `forta`.
- [GitHub Public API](https://github.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `github`.
- [GoPlus Security API](https://gopluslabs.io/) — `PUBLIC_KEY_REQUIRED`; registry ID `goplus`.
- [Halborn](https://www.halborn.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `halborn`.
- [Honeypot.is](https://honeypot.is/) — `PUBLIC_NO_AUTH`; registry ID `honeypot-is`.
- [Hypernative](https://www.hypernative.io/) — `PAID_PLAN_REQUIRED`; registry ID `hypernative`.
- [Immunefi](https://immunefi.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `immunefi`.
- [L2BEAT](https://l2beat.com/) — `PUBLIC_NO_AUTH`; registry ID `l2beat`.
- [Official Project & Exchange RSS Feeds](https://www.rssboard.org/) — `PUBLIC_NO_AUTH`; registry ID `rss-official`.
- [OpenZeppelin](https://www.openzeppelin.com/) — `PUBLIC_NO_AUTH`; registry ID `openzeppelin`.
- [PeckShield](https://peckshield.com/) — `PUBLIC_NO_AUTH`; registry ID `peckshield`.
- [Public Status Pages](https://www.atlassian.com/software/statuspage) — `PUBLIC_NO_AUTH`; registry ID `statuspage`.
- [Sherlock](https://sherlock.xyz/) — `PUBLIC_NO_AUTH`; registry ID `sherlock`.
- [SlowMist](https://www.slowmist.com/) — `PUBLIC_NO_AUTH`; registry ID `slowmist`.
- [Spearbit](https://spearbit.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `spearbit`.
- [Tenderly](https://tenderly.co/) — `PUBLIC_KEY_REQUIRED`; registry ID `tenderly`.
- [TokenSniffer](https://tokensniffer.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `tokensniffer`.
- [Trail of Bits](https://www.trailofbits.com/) — `PUBLIC_NO_AUTH`; registry ID `trail-of-bits`.
- [TRM Labs](https://www.trmlabs.com/) — `PAID_PLAN_REQUIRED`; registry ID `trmlabs`.
- [U.S. OFAC Sanctions](https://ofac.treasury.gov/) — `PUBLIC_NO_AUTH`; registry ID `ofac`.

### Social and community

- [Farcaster](https://docs.farcaster.xyz/) — `PUBLIC_KEY_REQUIRED`; registry ID `farcaster`.
- [Lens Protocol](https://docs.lens.xyz/) — `PUBLIC_KEY_REQUIRED`; registry ID `lens`.
- [Lookonchain](https://lookonchain.com/) — `PUBLIC_NO_AUTH`; registry ID `lookonchain`.
- [Mirror](https://mirror.xyz/) — `PUBLIC_NO_AUTH`; registry ID `mirror`.
- [Paragraph](https://paragraph.xyz/) — `PUBLIC_NO_AUTH`; registry ID `paragraph`.
- [Public Discord Announcements](https://discord.com/) — `USER_AUTH_REQUIRED`; registry ID `discord`.
- [Public Telegram Channels](https://telegram.org/) — `USER_AUTH_REQUIRED`; registry ID `telegram`.
- [Reddit Public Content](https://www.reddit.com/) — `PUBLIC_KEY_REQUIRED`; registry ID `reddit`.
- [Santiment](https://santiment.net/) — `PAID_PLAN_REQUIRED`; registry ID `santiment`.
- [X Public Posts](https://x.com/) — `PAID_PLAN_REQUIRED`; registry ID `x`.

### Tokenomics, supply and stablecoins

- [Binance Research](https://www.binance.com/en/research) — `PUBLIC_NO_AUTH`; registry ID `binance-research`.
- [Bubblemaps](https://bubblemaps.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `bubblemaps`.
- [Circle Transparency](https://www.circle.com/transparency) — `PUBLIC_NO_AUTH`; registry ID `circle-transparency`.
- [CoinMarketCap API](https://coinmarketcap.com/api/) — `PUBLIC_KEY_REQUIRED`; registry ID `coinmarketcap`.
- [CryptoRank](https://cryptorank.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `cryptorank`.
- [Delphi Digital](https://delphidigital.io/) — `PAID_PLAN_REQUIRED`; registry ID `delphi-digital`.
- [ICO Drops](https://icodrops.com/) — `PUBLIC_NO_AUTH`; registry ID `icodrops`.
- [Messari](https://messari.io/) — `LICENSE_REVIEW_REQUIRED`; registry ID `messari`.
- [Official Token & Vesting Contracts](https://ethereum.org/en/developers/docs/smart-contracts/) — `PUBLIC_NO_AUTH`; registry ID `official-token-contracts`.
- [RWA.xyz](https://www.rwa.xyz/) — `LICENSE_REVIEW_REQUIRED`; registry ID `rwa-xyz`.
- [Tether Transparency](https://tether.to/en/transparency/) — `PUBLIC_NO_AUTH`; registry ID `tether-transparency`.
- [TokenInsight](https://tokeninsight.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `tokeninsight`.
- [Tokenomist](https://tokenomist.ai/) — `PAID_PLAN_REQUIRED`; registry ID `tokenomist`.
- [TokenSniffer](https://tokensniffer.com/) — `LICENSE_REVIEW_REQUIRED`; registry ID `tokensniffer`.

## Access and integration semantics

Access state, integration lifecycle, and runtime health are independent axes:

- `PUBLIC_NO_AUTH`: public endpoint/document without credentials.
- `PUBLIC_KEY_REQUIRED`: API key or developer credential required.
- `PAID_PLAN_REQUIRED`: paid subscription or commercial agreement required.
- `USER_AUTH_REQUIRED`: user-authorized account/session required.
- `PRIVATE_PERMISSION_REQUIRED`: explicit permission to private data/workspace required.
- `NETWORK_RESTRICTED`: IP, geography, allowlist, or network restriction.
- `RATE_LIMITED`: quota currently prevents collection.
- `TEMPORARILY_UNAVAILABLE`: transient provider failure.
- `ENDPOINT_UNKNOWN`: source identity known, supported endpoint not confirmed.
- `LICENSE_REVIEW_REQUIRED`: commercial use, storage, attribution, or redistribution not cleared.
- `DISCONTINUED`: source or endpoint retired.

Integration status is one of `ADAPTER_EXISTS`, `NOT_INTEGRATED`, `PLANNED`, or `DEPRECATED`. Health is one of `NOT_CHECKED`, `HEALTHY`, `DEGRADED`, or `UNAVAILABLE`. Never infer health from access state.

## Source discovery and admission policy

1. Discover candidates from official developer portals, API docs, chain/ecosystem directories, protocol documentation, regulator portals, public datasets, and credible research references.
2. Confirm the canonical operator and official documentation URL. Avoid registering clones, unofficial mirrors, or scraped directories as authoritative providers.
3. Identify exact datasets/endpoints, supported chains/assets, timestamps, pagination, rate limits, plan gates, and data definitions.
4. Record access, geography, commercial-use, retention, attribution, and redistribution constraints separately.
5. Assign a source-family identifier and upstream dependencies. Aggregators that copy a common upstream feed must not count as independent corroboration.
6. Add new candidates as `NOT_INTEGRATED` and `NOT_CHECKED`. Use `ENDPOINT_UNKNOWN` if no supported endpoint is verified.
7. Implement adapters only against official, supported interfaces. Add schema/contract tests, timeout/rate-limit handling, and provenance fields.
8. Mark `HEALTHY` only after a successful runtime health probe; record last checked, last successful retrieval, latency, and error reason in the operational store.
9. Revalidate provider terms, endpoints, pricing, and status on a schedule. Retire or deprecate sources explicitly rather than silently deleting their history.

## Evidence and licensing rules

- Primary sources (chain state, official filings, official governance execution, signed project announcements, and original code/release artifacts) take precedence for claims within their scope.
- Provider-reported metrics remain attributed to the provider. Preserve original units, metric definitions, timestamps, endpoint/query identifiers, and retrieval time.
- News and social posts are discovery leads unless independently corroborated.
- Do not treat multiple aggregators as independent when they share an upstream dataset.
- Never bypass paywalls, login walls, CAPTCHAs, private groups, IP restrictions, API quotas, or terms of service. Do not use leaked or unauthorized credentials.
- Do not collect private personal information. Team and identity records must remain limited to relevant public professional or corporate context.
- Commercial use is not automatically permitted by public accessibility. Verify the license before storage, model training, redistribution, or resale.

## Operational API

Use `GET /api/sources` with optional filters:

- `domain`
- `accessState`
- `integrationStatus`
- `healthState`
- `q`

The API returns the catalogue, aggregate counts, and explicit limitations. It is a registry endpoint, not a live provider monitor.

## Expansion policy

The registry should grow by **verified source identity and unique data capability**, not by padding the count with duplicate brand aliases or every individual project feed. Chain-specific explorers, RPC instances, protocol subgraphs, project announcements, and governance forums should be registered as separate records when they have a distinct endpoint, operator, terms, or failure domain. A source-discovery job should propose additions for review; it must not silently promote unverified candidates to connected sources.


## Implemented exchange market adapters

- [Binance Spot API](https://developers.binance.com/docs/binance-spot-api-docs): 24-hour ticker for the requested BASE/USDT pair. Provider close time is retained.
- [Coinbase Exchange API](https://docs.cdp.coinbase.com/exchange/docs): product 24-hour statistics for BASE-USD. The provider endpoint does not expose an event timestamp in this response; NEXORA leaves provider update time null.
- [Kraken API](https://docs.kraken.com/api/): public ticker for BASE/USD (BTC is mapped to XBT). The selected ticker response does not expose a reliable event timestamp; NEXORA leaves provider update time null.

The unified endpoint is `GET /api/market/venues?symbol=BTC`. Each venue is queried independently and returns an explicit OK/ERROR state. A failed venue does not erase successful observations from other venues. Quote currency, source family, provider timestamp, and retrieval timestamp remain explicit. These integrations are market-data adapters only; they do not provide a full venue history, order-book feed, derivatives feed, or a persisted health-monitoring service.


## TradingView chart integration

- [TradingView Advanced Chart Widget](https://www.tradingview.com/widget/): integrated in the Market workspace as a hosted, interactive, display-only candlestick chart.
- NEXORA configures the chart for the selected Binance USDT symbol and displays RSI and MACD panels. Users can change the symbol and open the full TradingView chart.
- **Not a data API:** TradingView states that its widgets do not expose an API for exporting market data or indicator values. The widget cannot be used as a machine-readable source for NEXORA's evidence graph.
- **Evidence and AI boundary:** TradingView widget content is not scraped, parsed, persisted, correlated, used for AI training or synthesis, used for risk scoring, or treated as independent corroboration. NEXORA's exchange adapters remain the machine-readable market-data sources.
- **Commercial boundary:** the integration retains TradingView branding and is marked LICENSE_REVIEW_REQUIRED / RESTRICTED; commercial launch requires a review of current widget terms and applicable exchange data restrictions.



## Runtime source health probe

Use `GET /api/sources/health` to run read-only probes against the implemented API adapters:

- Binance Spot, Coinbase Exchange, Kraken, and DefiLlama are probed without credentials.
- CoinGecko is probed only when `COINGECKO_DEMO_API_KEY` is configured; otherwise it reports `NOT_CHECKED`.
- TradingView is intentionally excluded because its widget is a human-facing display integration, not a machine-readable data API.
- Results include a per-source state, response latency, HTTP status, check time, and a compact reason.
- States are `HEALTHY`, `DEGRADED`, `UNAVAILABLE`, and `NOT_CHECKED`. Slow responses, rate limits, and invalid response shapes are not reported as healthy.

This endpoint returns an ephemeral runtime snapshot. It does not write to the source catalogue, persist uptime history, establish an SLA, or prove full dataset correctness. A probe checks one representative endpoint and schema only. The response is briefly edge-cacheable to reduce repeated upstream requests.


## User-configurable integration settings

The Settings workspace now reads the complete source catalogue through `GET /api/sources` and lets a workspace select or skip providers independently. Selection preferences are saved in the current browser only; they are not yet synchronized across accounts or workspaces.

For providers that require an API key or paid access, the UI accepts a key temporarily in page memory and can export a local environment template plus a selected-source manifest. Secret values are never written to localStorage and are not submitted to the NEXORA server. The exported environment file must be added manually to a secure server-side secret manager (for example, Vercel project environment variables) before an existing server adapter can read it.

Important current limitations:
- The beta has no account authentication, per-user encrypted secret vault, or connected database persistence.
- Exporting a key file does not activate an adapter. Only sources with implemented adapters can be queried today; other catalogue entries remain planned/unconnected.
- OAuth and private account integrations require provider-specific authorization flows; a generic API-key field is not sufficient.
- Paid plans and commercial-use rights must be confirmed with each provider.
- Do not commit exported secret files to Git or share them publicly.


## Workspace integration persistence foundation

Migration `db/migrations/0002_workspace_source_integrations.sql` adds:

- `workspace_source_settings`: per-workspace source enable/disable state and non-secret configuration. Workspace members can read settings; only OWNER/ADMIN members can write them.
- `workspace_source_secrets`: encrypted credential envelopes (AES-256-GCM ciphertext, 12-byte nonce, key version). Only OWNER/ADMIN workspace members can access rows through trusted server-side code; ordinary members cannot read credentials.
- RLS policies bind write audit fields to the authenticated `app.user_id` transaction context. The application must set this value only after verifying the user's session.
- The encryption key belongs in a server-side secret manager as `NEXORA_CREDENTIAL_ENCRYPTION_KEY`, never in PostgreSQL, source control, or browser storage.

This is a database schema foundation, not a live secret vault. The beta still has no configured production database, authentication provider, encryption key, or server-side credential repository. The API must not accept or return credentials until those dependencies and the authenticated transaction boundary are implemented. CI applies the migration and runs the tenant/RLS smoke test against PostgreSQL 16.


## Executable market adapter update

DEX Screener now has a read-only market adapter using its documented public pair-search API. The adapter validates the requested base ticker, requires a positive USD price, chooses the highest-liquidity matching pair, and preserves the returned pair URL. It is an aggregator-family observation (onchain-market-dexscreener), not an exchange-native source or independent corroboration by default. Rate limits, commercial reuse terms and upstream lineage remain subject to review.


## Runtime selection enforcement

The browser-saved source selection is forwarded by the Market, DeFi, Discover and Research workspaces to their respective API routes. Those routes enforce domain-specific allowlists: Binance Spot, Coinbase Exchange, Kraken and DEX Screener for market observations; DefiLlama for DeFi TVL; CoinGecko for asset discovery and provider snapshots. TradingView remains a display-only widget and is rendered only when selected. An empty selection performs no upstream request for that route. Selection is still browser-local and is not an authenticated workspace policy; unsupported catalogue entries remain non-executable.


## Additional exchange market adapters

The market runtime now includes read-only public Spot ticker adapters for OKX, Bybit and Bitstamp, alongside Binance Spot, Coinbase Exchange, Kraken and DEX Screener. OKX and Bybit are queried using their documented public market ticker endpoints; Bitstamp uses its public pair ticker endpoint. Requests are limited to the requested base asset and the adapter's explicitly selected quote pair (USDT for OKX/Bybit, USD for Bitstamp). Each parser validates the provider response and exact pair before producing an observation. Provider timestamps are retained when supplied; missing fields remain null rather than being inferred.

The three exchange adapters are available in the Settings defaults, Market request allowlist and ephemeral source-health probes. Market source spreads compare only exchange-native observations with matching quote currencies; DEX Screener remains separately labeled as an aggregator. Public API access is not a grant of unrestricted commercial redistribution rights; review each provider's current terms and regional availability before launch.


## KuCoin and Gate.io Spot adapters

Two additional public exchange adapters are available for Spot market observations. KuCoin uses its public all-tickers snapshot and selects the exact BASE-USDT pair; Gate.io uses its public /spot/tickers endpoint with an exact BASE_USDT filter. Both retain source-family provenance and map 24-hour base/quote volume, high/low and percentage change only where the provider supplies those fields. KuCoin's changeRate is converted from a fraction to percent; Gate.io's change_percentage is already percent. The adapters never infer missing quote volume or provider timestamps.

Both sources are selectable in Settings and the Market request runtime, and are covered by live read-only health probes plus deterministic parser tests. KuCoin's all-tickers endpoint returns a provider snapshot and has its own published rate-limit weight; requests should be cached and rate-limited before increasing polling frequency. Review current provider API terms and regional availability before commercial use.


## Derivatives adapters

The registry includes executable public REST adapters for Binance USD-M Futures (`binance-derivatives`), Bybit USDT linear perpetuals (`bybit-derivatives`), and OKX USDT swaps (`okx-derivatives`). These are separate source identities from the Spot adapters. The Market workspace exposes funding rate, open interest, mark price, index price and next funding time while preserving instrument and provider provenance.

Raw open interest is not a common unit across venues: Binance/Bybit linear quantities are labeled base-asset units; OKX reports contract counts and a separate provider USD notional. Funding intervals remain provider-defined unless explicitly supplied by the provider contract. No cross-contract OI comparison is made by treating raw units as interchangeable.

A standalone Node.js 22 worker now implements public WebSocket collection for Binance USD-M `!forceOrder@arr`, Bybit `allLiquidation.{symbol}` (configured linear symbols), and OKX `liquidation-orders` SWAP. It normalizes and deduplicates events, persists them to PostgreSQL through migration 0003, and reports per-collector connection/message heartbeats. The code is implemented but is not running in a hosted environment until `DATABASE_URL`, migration 0003, and a persistent worker deployment are configured. Binance reports only the largest order per symbol per 1,000ms interval; Bybit and OKX have different coverage, and OKX explicitly states its channel is not a total liquidation count. Event quantities retain provider-specific units; USD notional is derived only for Binance base-asset quantities. Price semantics distinguish Binance average execution price from Bybit/OKX bankruptcy price. The Market API exposes stored events and five-minute temporal context links to current derivatives observations; these links are context-only, not causal proof or independent corroboration. The three REST endpoints remain covered by ephemeral health probes and deterministic parser/source-selection tests. Catalogue integration status means adapter/collector code exists, not that every endpoint is healthy, hosted, or commercially licensed.
