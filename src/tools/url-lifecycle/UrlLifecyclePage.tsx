import { useState } from "react";
import { Scrubber } from "../../shared/timeline/Scrubber";
import { useTimeline } from "../../shared/timeline/useTimeline";
import { EncapsulationVisual } from "./components/EncapsulationVisual";
import { StepDetailPanel } from "./components/StepDetailPanel";
import { lookupDomain } from "./data/doh";
import { buildPhases } from "./data/fixtures";
import type { DnsResult, PacketState } from "./types";
import "./UrlLifecyclePage.css";

const DEFAULT_DOMAIN = "example.com";

export function UrlLifecyclePage() {
  const [domainInput, setDomainInput] = useState(DEFAULT_DOMAIN);
  const [dns, setDns] = useState<DnsResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function runLookup(domain: string) {
    setLoading(true);
    const result = await lookupDomain(domain);
    setDns(result);
    setLoading(false);
  }

  const activeDomain = dns?.domain ?? DEFAULT_DOMAIN;
  const phases = buildPhases(
    activeDomain,
    dns ?? { source: "fallback", domain: activeDomain, records: [] }
  );

  const { state, steps, currentStep, dispatch } = useTimeline<PacketState>(phases);

  return (
    <div className="url-lifecycle-page">
      <header className="url-lifecycle-header">
        <h1>Type a URL, hit enter</h1>
        <p>DNS → TCP → TLS → HTTP, step by step. The DNS phase below is a real lookup.</p>
      </header>

      <form
        className="domain-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (domainInput.trim()) runLookup(domainInput.trim());
        }}
      >
        <input
          value={domainInput}
          onChange={(e) => setDomainInput(e.target.value)}
          placeholder="example.com"
          spellCheck={false}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Looking up…" : "Resolve"}
        </button>
      </form>

      {dns && (
        <p className="dns-source-note">
          {dns.source === "live"
            ? `Live DoH lookup for "${dns.domain}".`
            : `Fallback data used for "${dns.domain}" — ${dns.error}`}
        </p>
      )}

      {currentStep && (
        <>
          <EncapsulationVisual packetState={currentStep.packetState} />
          <StepDetailPanel
            step={currentStep}
            stepIndex={state.currentSeq}
            totalSteps={steps.length}
          />
        </>
      )}

      <Scrubber
        phases={state.phases}
        currentSeq={state.currentSeq}
        playing={state.playing}
        dispatch={dispatch}
      />
    </div>
  );
}
