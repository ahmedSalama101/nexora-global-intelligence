export type LiquidationContextEvent = {
  id: string;
  symbol: string;
  instrument: string;
  sourceId: string;
  eventAt: string;
};
export type DerivativesContextObservation = {
  sourceId: string;
  instrument: string;
  observedAt: string;
  fundingRate: number | null;
  openInterestUsd: number | null;
  markPrice: number | null;
  indexPrice: number | null;
};
export type LiquidationContextLink = {
  eventId: string;
  eventSourceId: string;
  observationSourceId: string;
  eventAt: string;
  observedAt: string;
  timeDeltaMs: number;
  signals: {
    fundingRate: number | null;
    openInterestUsd: number | null;
    markPrice: number | null;
    indexPrice: number | null;
  };
  interpretation: "TEMPORAL_CONTEXT_ONLY";
};

function baseSymbol(instrument: string): string {
  if (instrument.endsWith("-USDT-SWAP")) return instrument.slice(0, -10);
  if (instrument.endsWith("USDT")) return instrument.slice(0, -4);
  return instrument;
}

/**
 * Attach nearby derivatives snapshots to liquidation events without asserting
 * causality, same-event identity, or independent corroboration.
 */
export function linkLiquidationsToDerivatives(
  events: readonly LiquidationContextEvent[],
  observations: readonly DerivativesContextObservation[],
  maxSkewMs = 5 * 60 * 1000,
): LiquidationContextLink[] {
  if (!Number.isFinite(maxSkewMs) || maxSkewMs < 0) throw new Error("maxSkewMs must be finite and non-negative.");
  const valid = observations.filter(item =>
    Number.isFinite(Date.parse(item.observedAt)) &&
    [item.fundingRate, item.openInterestUsd, item.markPrice, item.indexPrice]
      .every(value => value === null || Number.isFinite(value))
  );
  const links: LiquidationContextLink[] = [];
  for (const event of events) {
    const eventTime = Date.parse(event.eventAt);
    if (!Number.isFinite(eventTime)) continue;
    for (const observation of valid) {
      if (baseSymbol(event.instrument) !== baseSymbol(observation.instrument)) continue;
      const observationTime = Date.parse(observation.observedAt);
      const timeDeltaMs = Math.abs(observationTime - eventTime);
      if (timeDeltaMs > maxSkewMs) continue;
      links.push({
        eventId: event.id, eventSourceId: event.sourceId, observationSourceId: observation.sourceId,
        eventAt: event.eventAt, observedAt: observation.observedAt, timeDeltaMs,
        signals: {
          fundingRate: observation.fundingRate, openInterestUsd: observation.openInterestUsd,
          markPrice: observation.markPrice, indexPrice: observation.indexPrice
        },
        interpretation: "TEMPORAL_CONTEXT_ONLY"
      });
    }
  }
  return links.sort((a,b) => a.timeDeltaMs - b.timeDeltaMs);
}
