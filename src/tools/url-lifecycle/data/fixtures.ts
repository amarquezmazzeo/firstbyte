import type { Phase, Step } from "../../../shared/timeline/types";
import type { DnsResult, Layer, PacketState } from "../types";

type RawStep = Omit<Step<PacketState>, "seq">;

function pkt(layers: Layer[], direction: PacketState["direction"]): PacketState {
  return { layers, direction };
}

function buildDnsPhase(domain: string, dns: DnsResult): RawStep[] {
  const answerLines = dns.records.length
    ? dns.records.map((r) => `${r.name}  ${r.ttl}s  ${r.type}  ${r.data}`).join("\n")
    : "No records returned.";

  return [
    {
      id: "dns-query",
      label: `Resolver query: ${domain}`,
      detail: `The browser asks a DNS resolver to translate "${domain}" into an IP address. This query is sent over DNS-over-HTTPS (DoH) to a public resolver, encrypted end-to-end.`,
      layer: "Application (DNS)",
      packetState: pkt(["http"], "request"),
      durationMs: 600,
    },
    {
      id: "dns-answer",
      label: dns.source === "live" ? "Live DNS answer received" : "DNS answer (fallback data)",
      detail:
        dns.source === "live"
          ? `Real answer for "${domain}", looked up just now over DoH:\n\n${answerLines}`
          : `Live DoH lookup failed (${dns.error ?? "unknown error"}), so this is illustrative fallback data:\n\n${answerLines}`,
      layer: "Application (DNS)",
      packetState: pkt(["http"], "response"),
      durationMs: 600,
    },
  ];
}

const TCP_STEPS: RawStep[] = [
  {
    id: "tcp-syn",
    label: "TCP SYN",
    detail:
      "The client picks a random source port and sends a SYN segment to port 443 on the server, proposing an initial sequence number to start the three-way handshake.",
    layer: "Transport (TCP)",
    packetState: pkt(["tcp", "ip", "ethernet"], "request"),
    durationMs: 700,
  },
  {
    id: "tcp-synack",
    label: "TCP SYN-ACK",
    detail:
      "The server acknowledges the client's sequence number and replies with its own SYN, proposing its own initial sequence number.",
    layer: "Transport (TCP)",
    packetState: pkt(["tcp", "ip", "ethernet"], "response"),
    durationMs: 700,
  },
  {
    id: "tcp-ack",
    label: "TCP ACK",
    detail:
      "The client acknowledges the server's sequence number. The connection is now established — both sides can send data.",
    layer: "Transport (TCP)",
    packetState: pkt(["tcp", "ip", "ethernet"], "request"),
    durationMs: 500,
  },
];

const TLS_STEPS: RawStep[] = [
  {
    id: "tls-clienthello",
    label: "TLS ClientHello",
    detail:
      "The client sends supported cipher suites, a random nonce, and — via the SNI extension — the hostname it's connecting to, in plaintext, so the server (or a load balancer) knows which certificate to present.",
    layer: "Session (TLS 1.3)",
    packetState: pkt(["tls", "tcp", "ip", "ethernet"], "request"),
    durationMs: 800,
  },
  {
    id: "tls-serverhello",
    label: "TLS ServerHello + certificate + key share",
    detail:
      "The server responds with its chosen cipher suite, its own key share, and its certificate chain. In TLS 1.3 this happens in a single round trip — encrypted handshake data follows almost immediately.",
    layer: "Session (TLS 1.3)",
    packetState: pkt(["tls", "tcp", "ip", "ethernet"], "response"),
    durationMs: 900,
  },
  {
    id: "tls-finished",
    label: "Finished — session keys derived",
    detail:
      "Both sides derive symmetric session keys from the exchanged key shares. From this point on, everything — including the HTTP request itself — is encrypted.",
    layer: "Session (TLS 1.3)",
    packetState: pkt(["tls", "tcp", "ip", "ethernet"], "request"),
    durationMs: 500,
  },
];

function buildHttpPhase(domain: string): RawStep[] {
  return [
    {
      id: "http-request",
      label: "HTTP GET request",
      detail: `Inside the encrypted TLS record, the browser sends:\n\nGET / HTTP/1.1\nHost: ${domain}\nUser-Agent: ...\nAccept: text/html`,
      layer: "Application (HTTP)",
      packetState: pkt(["http", "tls", "tcp", "ip", "ethernet"], "request"),
      durationMs: 700,
    },
    {
      id: "http-response",
      label: "HTTP 200 OK response",
      detail:
        "The server replies with a status line, response headers (content-type, caching, etc.), and the response body. The browser starts parsing HTML the moment the first bytes arrive — this is \"first byte.\"",
      layer: "Application (HTTP)",
      packetState: pkt(["http", "tls", "tcp", "ip", "ethernet"], "response"),
      durationMs: 800,
    },
  ];
}

export function buildPhases(domain: string, dns: DnsResult): Phase<PacketState>[] {
  const phasesRaw: { id: string; name: string; steps: RawStep[] }[] = [
    { id: "dns", name: "DNS", steps: buildDnsPhase(domain, dns) },
    { id: "tcp", name: "TCP handshake", steps: TCP_STEPS },
    { id: "tls", name: "TLS handshake", steps: TLS_STEPS },
    { id: "http", name: "HTTP exchange", steps: buildHttpPhase(domain) },
  ];

  let seq = 0;
  return phasesRaw.map((phase) => ({
    id: phase.id,
    name: phase.name,
    steps: phase.steps.map((step) => ({ ...step, seq: seq++ })),
  }));
}
