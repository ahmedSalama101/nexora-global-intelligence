# Opportunity & Risk Scoring
Scores are prioritization heuristics, not forecasts or investment advice.
## Non-netting rule
Publish two scores: Opportunity (0-100) and Risk (0-100). Never subtract or average risk away. High opportunity + high risk means high-upside/high-risk research candidate.
## Opportunity dimensions and weights
Product utility 15; adoption/usage 15; technical execution 10; integrations 10; catalysts 15; token value capture 10; on-chain traction 10; market positioning 5; team execution evidence 5; evidence quality/freshness 5.
## Risk dimensions and weights
Security 20; liquidity/manipulation 15; unlocks/concentration 15; governance/admin controls 10; product/execution 10; regulation 10; counterparty/bridge dependencies 10; evidence gaps 5; macro sensitivity 5.
## Asset-class dimension mapping
The dimensions above are the crypto set. For other classes, keep the two-score structure and the
weights where they still measure something, and map the rest explicitly instead of scoring zero:

| Crypto dimension | Tokenized equity | Commodity / index / FX |
| --- | --- | --- |
| token value capture | capital return and shareholder structure of the issuer, and whether the contract captures any of it | not applicable |
| on-chain traction | not applicable | not applicable |
| unlocks / concentration | share count, offerings, lockups and float for the contract | contract open interest concentration |
| product utility / adoption | revenue, margins, guidance and adoption evidence | physical balance, demand indicators and policy |
| security | contract specification, venue and custodian risk | venue and settlement risk |
| regulation | issuer jurisdiction and listing rules | policy and trade-policy exposure |

A dimension with no meaning in a class is `Not Assessed` with the reason, never a zero, and the
score states which dimensions were mapped. A tokenomics gate is never applied to a commodity, and an
earnings gate is never applied to a token.

## Method
Rate each dimension 0-5; weighted score = sum((rating/5)*weight). Missing data is unknown, never zero risk. If identity, liquidity or security is unknown, return Insufficient Evidence or Provisional with caveats.
## Bands
Opportunity: 0-24 weak; 25-44 limited; 45-64 mixed/monitor; 65-79 strong research candidate; 80-100 exceptional evidence requiring full risk review.
Risk: 0-19 limited observed risk (not risk-free); 20-39 moderate; 40-59 elevated; 60-79 high; 80-100 critical.
## Controls
Always test counter-thesis. Do not award points for hype, follower counts or unverified partnerships. Avoid double-counting. Explain weight changes. Report confidence, evidence coverage, freshness, assumptions and horizon.
