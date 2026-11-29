import { useEffect, useState } from "react";
import { buildDefaultRadarConfig, type RadarConfig, type RadarSource } from "../radar-config";

export function meta() {
  return [{ title: "选题雷达 · 看得懂工作台" }];
}

export default function EditorialRadarPage() {
  const [config, setConfig] = useState<RadarConfig>(() => buildDefaultRadarConfig());
  const [statusMeta, setStatusMeta] = useState<{ updatedAt: string; fetchedSources: number; totalSources: number; itemCount: number } | null>(null);
  const [followinMeta, setFollowinMeta] = useState<{ configured: boolean; count: number; error: string | null } | null>(null);
  const [newFollowinQuery, setNewFollowinQuery] = useState("");
  const [newKeyword, setNewKeyword] = useState("");
  const [newSourceName, setNewSourceName] = useState("");
  const [newSourceUrl, setNewSourceUrl] = useState("");
  const [newSourceRegion, setNewSourceRegion] = useState<"overseas" | "cn">("overseas");
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 4500);
  };

  useEffect(() => {
    fetch("/api/studio/radar-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.config) {
          setConfig({
            ...buildDefaultRadarConfig(),
            ...d.config,
            followin: { ...buildDefaultRadarConfig().followin, ...(d.config.followin ?? {}) },
          });
          setStatusMeta({
            updatedAt: d.updatedAt || "",
            fetchedSources: d.fetchedSources || 0,
            totalSources: d.totalSources || d.config.sources.length,
            itemCount: d.itemCount || 0,
          });
          if (d.followin) setFollowinMeta(d.followin);
        }
      })
      .catch(() => {
        // 静态版（GitHub Pages）使用默认配置展示
      });
  }, []);

  const enabledOverseas = config.sources.filter((s) => s.enabled && s.region === "overseas").length;
  const enabledCn = config.sources.filter((s) => s.enabled && s.region === "cn").length;
  const enabledTotal = enabledOverseas + enabledCn;

  const saveConfig = async (refresh: boolean) => {
    if (refresh) setRefreshing(true);
    else setSaving(true);
    try {
      const res = await fetch("/api/studio/radar-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config, refresh }),
      });
      if (!res.ok) throw new Error(`保存失败 (${res.status})`);
      const data = await res.json();
      if (data.refreshResult) {
        setStatusMeta({
          updatedAt: data.refreshResult.updatedAt || "",
          fetchedSources: data.refreshResult.fetchedSources || 0,
          totalSources: data.refreshResult.totalSources || enabledTotal,
          itemCount: data.refreshResult.count || 0,
        });
        showToast(`已保存并重新抓取：成功 ${data.refreshResult.fetchedSources}/${data.refreshResult.totalSources} 源，更新 ${data.refreshResult.count} 条精选！`);
      } else {
        showToast("已保存「主编选题雷达」配置，列表排序与屏蔽规则已生效。");
      }
    } catch {
      showToast("本地实时服务未连接（若在 GitHub Pages 静态预览，请回到 localhost:3000 保存并立即抓取）。");
    } finally {
      setSaving(false);
      setRefreshing(false);
    }
  };

  const addKeywords = () => {
    const parts = newKeyword
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;
    setConfig((prev) => ({
      ...prev,
      blockedKeywords: Array.from(new Set([...prev.blockedKeywords, ...parts])),
    }));
    setNewKeyword("");
  };

  const removeKeyword = (kw: string) => {
    setConfig((prev) => ({
      ...prev,
      blockedKeywords: prev.blockedKeywords.filter((k) => k !== kw),
    }));
  };

  const toggleSource = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      sources: prev.sources.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    }));
  };

  const removeSource = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      sources: prev.sources.filter((s) => s.id !== id),
    }));
  };

  const addSource = () => {
    const name = newSourceName.trim();
    const url = newSourceUrl.trim();
    if (!name || !url.startsWith("http")) {
      showToast("请填写信源名称以及以 http/https 开头的 RSS 链接。");
      return;
    }
    const item: RadarSource = {
      id: `rss-custom-${Date.now()}`,
      name,
      url,
      region: newSourceRegion,
      enabled: true,
      tags: [newSourceRegion === "cn" ? "国内中文" : "海外一手", "自定义"],
    };
    setConfig((prev) => ({ ...prev, sources: [item, ...prev.sources] }));
    setNewSourceName("");
    setNewSourceUrl("");
    showToast(`已添加信源「${name}」，点击右上角「保存并立即抓取」即可生效。`);
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 lg:py-8">
      {/* 顶栏 */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-accent">
            <span>主编选题雷达 · 两阶段硬过滤 + 严格时间线引擎</span>
            {statusMeta && (
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px]">
                已抓 {statusMeta.fetchedSources}/{statusMeta.totalSources} 源 · 当前 {statusMeta.itemCount} 条 · {statusMeta.updatedAt}
              </span>
            )}
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink">选题雷达与信源管理</h1>
          <p className="mt-1 text-sm text-ink-3">
            实时调整五大核心赛道权重、增删 70/30 海外与国内 RSS 信源、自定义一票否决屏蔽词，并强制控制首页时间线排序。
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving || refreshing}
            onClick={() => saveConfig(false)}
            className="rounded-lg border border-line bg-bg-elevated px-3.5 py-2 text-xs font-semibold text-ink hover:bg-bg-sunk disabled:opacity-50"
          >
            {saving ? "保存中…" : "仅保存配置"}
          </button>
          <button
            type="button"
            disabled={saving || refreshing}
            onClick={() => saveConfig(true)}
            className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-50"
          >
            {refreshing ? "正在按新规则抓取精选…" : "保存并立即按新规则抓取"}
          </button>
        </div>
      </div>

      {toast && (
        <div className="mb-5 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-xs font-medium text-ink">
          {toast}
        </div>
      )}

      {/* 1. 时间线排序 & 时效窗口 & 70/30 配比 */}
      <section className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-line bg-bg-elevated p-4">
          <div className="text-xs font-semibold text-ink-2">时间线排序规则</div>
          <div className="mt-3 space-y-2">
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-line p-2.5 text-xs">
              <input
                type="radio"
                name="sortMode"
                checked={config.sortMode === "time_desc"}
                onChange={() => setConfig((p) => ({ ...p, sortMode: "time_desc" }))}
                className="mt-0.5 accent-[var(--accent)]"
              />
              <div>
                <div className="font-semibold text-ink">严格按发布时间倒序（推荐）</div>
                <div className="mt-0.5 text-[11px] text-ink-3">今天 29 号全部排在 28 号前，精确到北京时间时分</div>
              </div>
            </label>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-line p-2.5 text-xs">
              <input
                type="radio"
                name="sortMode"
                checked={config.sortMode === "today_score"}
                onChange={() => setConfig((p) => ({ ...p, sortMode: "today_score" }))}
                className="mt-0.5 accent-[var(--accent)]"
              />
              <div>
                <div className="font-semibold text-ink">按天分组，当天内高分优先</div>
                <div className="mt-0.5 text-[11px] text-ink-3">29 号区块一定在 28 号前，同一天内按价值评分排</div>
              </div>
            </label>
          </div>
        </div>

        <div className="rounded-xl border border-line bg-bg-elevated p-4">
          <div className="text-xs font-semibold text-ink-2">新闻时效窗口</div>
          <p className="mt-1 text-[11px] text-ink-3">超过窗口期的旧闻在第一阶段直接丢弃，不进入首页。</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[24, 48, 72].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setConfig((p) => ({ ...p, maxAgeHours: h }))}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  config.maxAgeHours === h
                    ? "bg-accent text-white"
                    : "border border-line bg-bg-sunk text-ink-2 hover:text-ink"
                }`}
              >
                最近 {h} 小时
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-bg-elevated p-4">
          <div className="text-xs font-semibold text-ink-2">内容配比（数字金融 / 宏观AI）</div>
          <p className="mt-1 text-[11px] text-ink-3">
            当前目标：数字金融/Web3 <strong className="text-ink">{config.web3Ratio ?? 40}%</strong> / 宏观与 AI{" "}
            <strong className="text-ink">{100 - (config.web3Ratio ?? 40)}%</strong>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { label: "30/70 偏宏观", val: 30 },
              { label: "40/60（推荐）", val: 40 },
              { label: "50/50 均衡", val: 50 },
            ].map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setConfig((p) => ({ ...p, web3Ratio: opt.val }))}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                  (config.web3Ratio ?? 40) === opt.val
                    ? "bg-accent text-white"
                    : "border border-line bg-bg-sunk text-ink-2 hover:text-ink"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 1.5 Followin MCP 实时信源控制卡 */}
      <section className="mb-6 rounded-xl border border-accent/30 bg-bg-elevated p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-ink">Followin MCP 实时信源（财经 / 科技 / 研报快讯）</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  followinMeta?.configured
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                {followinMeta?.configured
                  ? `已连通 · 本轮贡献 ${followinMeta.count} 条`
                  : "等待环境变量 FOLLOWIN_API_KEY"}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-ink-3">
              通过 Streamable HTTP 实时拉取 Followin `news`（媒体 + 研报），与 18 个 RSS 混合去噪后严格按时间倒序展示。
            </p>
          </div>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-bg-sunk px-3 py-1.5 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              checked={config.followin?.enabled ?? true}
              onChange={() =>
                setConfig((p) => ({
                  ...p,
                  followin: { ...(p.followin ?? buildDefaultRadarConfig().followin), enabled: !(p.followin?.enabled ?? true) },
                }))
              }
              className="accent-[var(--accent)]"
            />
            {config.followin?.enabled ?? true ? "已开启 Followin 抓取" : "已暂停 Followin 抓取"}
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={newFollowinQuery}
            onChange={(e) => setNewFollowinQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const q = newFollowinQuery.trim();
                if (!q) return;
                setConfig((p) => ({
                  ...p,
                  followin: {
                    ...(p.followin ?? buildDefaultRadarConfig().followin),
                    queries: Array.from(new Set([...(p.followin?.queries ?? []), q])),
                  },
                }));
                setNewFollowinQuery("");
              }
            }}
            placeholder="新增 Followin 实时检索词（英文召回最佳，如：US Treasury yields tariff AI chips）"
            className="min-w-[260px] flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-xs text-ink outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={() => {
              const q = newFollowinQuery.trim();
              if (!q) return;
              setConfig((p) => ({
                ...p,
                followin: {
                  ...(p.followin ?? buildDefaultRadarConfig().followin),
                  queries: Array.from(new Set([...(p.followin?.queries ?? []), q])),
                },
              }));
              setNewFollowinQuery("");
            }}
            className="rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            + 添加检索词
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(config.followin?.queries ?? []).map((q) => (
            <span
              key={q}
              className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs text-ink"
            >
              {q}
              <button
                type="button"
                onClick={() =>
                  setConfig((p) => ({
                    ...p,
                    followin: {
                      ...(p.followin ?? buildDefaultRadarConfig().followin),
                      queries: (p.followin?.queries ?? []).filter((item) => item !== q),
                    },
                  }))
                }
                className="text-ink-3 hover:text-red-500"
                title="移除"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </section>

      {/* 2. 五大核心赛道权重 */}
      <section className="mb-6 rounded-xl border border-line bg-bg-elevated p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-ink">五大核心主攻赛道</h2>
            <p className="text-xs text-ink-3">Gemini 精选时会严格优先命中勾选赛道，并在卡片首标签标出赛道名。</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {config.tracks.map((track) => (
            <div
              key={track.key}
              className={`rounded-xl border p-3.5 transition ${
                track.enabled ? "border-accent/40 bg-bg-sunk/40" : "border-line opacity-60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-ink">
                  <input
                    type="checkbox"
                    checked={track.enabled}
                    onChange={() =>
                      setConfig((p) => ({
                        ...p,
                        tracks: p.tracks.map((t) => (t.key === track.key ? { ...t, enabled: !t.enabled } : t)),
                      }))
                    }
                    className="accent-[var(--accent)]"
                  />
                  {track.label}
                </label>
                <span className="rounded bg-accent/10 px-1.5 py-0.5 text-[11px] font-bold text-accent">
                  权重 {track.weight}/5
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-ink-3">{track.desc}</p>
              <div className="mt-2.5 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() =>
                      setConfig((p) => ({
                        ...p,
                        tracks: p.tracks.map((t) => (t.key === track.key ? { ...t, weight: w } : t)),
                      }))
                    }
                    className={`h-6 w-6 rounded text-[11px] font-semibold ${
                      track.weight >= w ? "bg-accent text-white" : "bg-bg-elevated text-ink-3 border border-line"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 一票否决屏蔽词 */}
      <section className="mb-6 rounded-xl border border-line bg-bg-elevated p-5">
        <h2 className="text-sm font-bold text-ink">一票否决屏蔽关键词（{config.blockedKeywords.length} 个）</h2>
        <p className="mt-0.5 text-xs text-ink-3">
          命中以下任意词条的新闻（如区域政经琐事、小众软件漏洞）会在抓取阶段和 AI 精选后被双重拦截，绝不出现在首页。
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addKeywords();
              }
            }}
            placeholder="输入想屏蔽的词（支持逗号分隔，如：中东基建, 市政选举）"
            className="min-w-[260px] flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-xs text-ink outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={addKeywords}
            className="rounded-lg bg-ink px-4 py-2 text-xs font-semibold text-bg hover:opacity-90"
          >
            + 添加屏蔽词
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {config.blockedKeywords.map((kw) => (
            <span
              key={kw}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg-sunk px-2.5 py-1 text-xs text-ink-2"
            >
              {kw}
              <button
                type="button"
                onClick={() => removeKeyword(kw)}
                className="text-ink-3 hover:text-red-500"
                title="移除"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </section>

      {/* 4. 70/30 信源池管理 */}
      <section className="rounded-xl border border-line bg-bg-elevated p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink">
              RSS 信源池（已启用 {enabledTotal} 个：海外 {enabledOverseas} / 国内 {enabledCn}）
            </h2>
            <p className="text-xs text-ink-3">已自动清退失效的 36氪/虎嗅旧 RSS 及泛安全漏洞源，可随时开关或新增自定义源。</p>
          </div>
        </div>

        {/* 新增自定义 RSS */}
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-line bg-bg-sunk/40 p-3">
          <input
            value={newSourceName}
            onChange={(e) => setNewSourceName(e.target.value)}
            placeholder="新信源名称（如：华尔街见闻）"
            className="w-44 rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
          />
          <input
            value={newSourceUrl}
            onChange={(e) => setNewSourceUrl(e.target.value)}
            placeholder="RSS 链接（https://...）"
            className="min-w-[220px] flex-1 rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
          />
          <select
            value={newSourceRegion}
            onChange={(e) => setNewSourceRegion(e.target.value as "overseas" | "cn")}
            className="rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none"
          >
            <option value="overseas">海外一手</option>
            <option value="cn">国内中文</option>
          </select>
          <button
            type="button"
            onClick={addSource}
            className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            + 新增信源
          </button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {config.sources.map((src) => (
            <div
              key={src.id}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                src.enabled ? "border-line bg-bg" : "border-line/60 bg-bg-sunk/30 opacity-60"
              }`}
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={src.enabled}
                  onChange={() => toggleSource(src.id)}
                  className="accent-[var(--accent)]"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        src.region === "cn" ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                      }`}
                    >
                      {src.region === "cn" ? "国内" : "海外"}
                    </span>
                    <span className="truncate font-semibold text-ink">{src.name}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-ink-3">{src.url}</div>
                </div>
              </label>
              <button
                type="button"
                onClick={() => removeSource(src.id)}
                className="shrink-0 rounded px-2 py-1 text-[11px] text-ink-3 hover:bg-red-500/10 hover:text-red-500"
              >
                删除
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
