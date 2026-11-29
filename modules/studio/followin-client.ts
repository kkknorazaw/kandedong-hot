// Followin Streamable HTTP MCP Client (https://mcp.followin.io/v2/mcp)
// 密钥仅通过环境变量 FOLLOWIN_API_KEY 注入，严禁写入 Git 仓库。

export interface FollowinArticleItem {
  title: string;
  link: string;
  summary: string;
  sourceId: string;
  sourceName: string;
  region: "overseas" | "cn";
  publishedAt: string;
}

export interface FollowinFetchOptions {
  enabled: boolean;
  queries: string[];
  sources?: string[];
  limitPerQuery?: number;
  timeRange?: string;
}

const FOLLOWIN_MCP_URL = process.env.FOLLOWIN_MCP_URL?.trim() || "https://mcp.followin.io/v2/mcp";

function parseMcpResponse(raw: string): any {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) return JSON.parse(trimmed);
  const dataLines = trimmed
    .split(/\r?\n/)
    .filter((l) => l.startsWith("data:"))
    .map((l) => l.slice(5).trim())
    .filter(Boolean);
  for (let i = dataLines.length - 1; i >= 0; i--) {
    try {
      return JSON.parse(dataLines[i]!);
    } catch {
      // try previous event
    }
  }
  return null;
}

function hostLabel(url?: string): string {
  if (!url) return "Followin";
  try {
    const h = new URL(url).hostname.replace(/^www\./, "");
    return `Followin · ${h}`;
  } catch {
    return "Followin";
  }
}

async function callFollowinNewsQuery(
  apiKey: string,
  query: string,
  sources: string[],
  limit: number,
  timeRange: string,
): Promise<FollowinArticleItem[]> {
  const res = await fetch(FOLLOWIN_MCP_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method: "tools/call",
      params: {
        name: "news",
        arguments: {
          query,
          sources,
          time_range: timeRange,
          sort_by: "time",
          limit,
          verbosity: "concise",
        },
      },
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`Followin MCP HTTP ${res.status}`);
  const rpc = parseMcpResponse(await res.text());
  const textPayload = rpc?.result?.content?.find((c: any) => c.type === "text")?.text;
  if (!textPayload) return [];
  const parsed = JSON.parse(textPayload);
  const articles: any[] = parsed?.results?.articles ?? [];
  return articles
    .filter((a) => a?.title && a?.source_url)
    .map((a) => {
      const ts = Number(a.published_ts);
      const iso = Number.isFinite(ts) && ts > 1_000_000_000_000 ? new Date(ts).toISOString() : new Date().toISOString();
      const lang = String(a.source_lang || "").toLowerCase();
      return {
        title: String(a.title).trim().slice(0, 180),
        link: String(a.source_url).trim(),
        summary: String(a.content || a.title).replace(/\s+/g, " ").trim().slice(0, 280),
        sourceId: "mcp-followin-news",
        sourceName: hostLabel(a.source_url),
        region: lang.startsWith("zh") ? "cn" : "overseas",
        publishedAt: iso,
      };
    });
}

export async function fetchFollowinNews(opts: FollowinFetchOptions): Promise<{
  configured: boolean;
  ok: boolean;
  items: FollowinArticleItem[];
  error?: string;
}> {
  const apiKey = process.env.FOLLOWIN_API_KEY?.trim();
  if (!apiKey) return { configured: false, ok: false, items: [] };
  if (!opts.enabled) return { configured: true, ok: true, items: [] };

  const queries = (opts.queries ?? []).map((q) => q.trim()).filter(Boolean).slice(0, 4);
  if (!queries.length) return { configured: true, ok: true, items: [] };

  const sources = opts.sources?.length ? opts.sources : ["media", "research"];
  const limit = Math.min(Math.max(opts.limitPerQuery || 6, 3), 12);
  const timeRange = opts.timeRange || "24h";

  const results = await Promise.allSettled(
    queries.map((q) => callFollowinNewsQuery(apiKey, q, sources, limit, timeRange)),
  );

  const seen = new Set<string>();
  const merged: FollowinArticleItem[] = [];
  let firstError: string | undefined;

  for (const r of results) {
    if (r.status === "fulfilled") {
      for (const item of r.value) {
        const key = item.link || item.title;
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(item);
      }
    } else if (!firstError) {
      firstError = r.reason instanceof Error ? r.reason.message : String(r.reason);
    }
  }

  return {
    configured: true,
    ok: merged.length > 0 || !firstError,
    items: merged,
    error: firstError,
  };
}
