// Encapsulation layers, ordered innermost (payload) to outermost (wire).
export const LAYER_ORDER = ["http", "tls", "tcp", "ip", "ethernet"] as const;
export type Layer = (typeof LAYER_ORDER)[number];

export interface PacketState {
  /** Layers currently wrapping the payload, e.g. building up = ["http"], ["http","tls"], ... */
  layers: Layer[];
  direction: "request" | "response" | "none";
}

export interface DnsRecord {
  name: string;
  type: string;
  ttl: number;
  data: string;
}

export interface DnsResult {
  source: "live" | "fallback";
  domain: string;
  records: DnsRecord[];
  error?: string;
}
