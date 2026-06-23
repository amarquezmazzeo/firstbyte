import type { DnsRecord, DnsResult } from "../types";

const DOH_ENDPOINT = "https://cloudflare-dns.com/dns-query";

const TYPE_NAMES: Record<number, string> = {
  1: "A",
  5: "CNAME",
  28: "AAAA",
};

interface DohAnswer {
  name: string;
  type: number;
  TTL: number;
  data: string;
}

interface DohResponse {
  Status: number;
  Answer?: DohAnswer[];
}

const FALLBACK: DnsRecord[] = [
  { name: "example.com.", type: "A", ttl: 300, data: "93.184.215.14" },
  { name: "example.com.", type: "AAAA", ttl: 300, data: "2606:2800:21f:cb07:6820:80da:af6b:8b2c" },
];

async function queryType(domain: string, type: "A" | "AAAA"): Promise<DohAnswer[]> {
  const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(domain)}&type=${type}`;
  const res = await fetch(url, { headers: { Accept: "application/dns-json" } });
  if (!res.ok) {
    throw new Error(`DoH HTTP ${res.status}`);
  }
  const body = (await res.json()) as DohResponse;
  if (body.Status !== 0) {
    return [];
  }
  return body.Answer ?? [];
}

export async function lookupDomain(domain: string): Promise<DnsResult> {
  try {
    const [aAnswers, aaaaAnswers] = await Promise.all([
      queryType(domain, "A"),
      queryType(domain, "AAAA").catch(() => [] as DohAnswer[]),
    ]);

    const answers = [...aAnswers, ...aaaaAnswers];
    if (answers.length === 0) {
      return {
        source: "fallback",
        domain,
        records: FALLBACK,
        error: "No A/AAAA records found (NXDOMAIN or no answer)",
      };
    }

    const records: DnsRecord[] = answers.map((a) => ({
      name: a.name,
      type: TYPE_NAMES[a.type] ?? String(a.type),
      ttl: a.TTL,
      data: a.data,
    }));

    return { source: "live", domain, records };
  } catch (err) {
    return {
      source: "fallback",
      domain,
      records: FALLBACK,
      error: err instanceof Error ? err.message : "DoH lookup failed",
    };
  }
}
