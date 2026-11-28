import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  countChineseChars,
  INITIAL_DRAFTS,
  loadLocal,
  runComplianceCheck,
  saveLocal,
  type ArticleIllustration,
  type DraftArticle,
} from "../data";

export function meta() {
  return [{ title: "今日精选文章（待发布深度长文库） · 看得懂" }];
}

const STORAGE_KEY = "kandedong_studio_drafts_v2";
const MIN_CHINESE_CHARS = 1200;

function downloadSvgAsPng(svgEl: SVGSVGElement | null, filename: string) {
  if (!svgEl) return;
  const xml = new XMLSerializer().serializeToString(svgEl);
  const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const scale = 2;
    const w = svgEl.viewBox.baseVal.width || 800;
    const h = svgEl.viewBox.baseVal.height || 360;
    const canvas = document.createElement("canvas");
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, w, h);
      const a = document.createElement("a");
      a.download = `${filename}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

function EditorialIllustration({ item }: { item: ArticleIllustration }) {
  const svgRef = useRef<SVGSVGElement>(null);

  return (
    <figure className="my-5 overflow-hidden rounded-xl border border-line bg-bg-elevated">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <div>
          <div className="text-sm font-semibold text-ink">{item.title}</div>
          <div className="text-xs text-ink-3">{item.caption}</div>
        </div>
        <button
          type="button"
          onClick={() => downloadSvgAsPng(svgRef.current, item.id)}
          className="shrink-0 rounded-lg border border-line bg-bg px-3 py-1.5 text-xs font-medium text-ink hover:bg-bg-sunk"
        >
          导出 2x 高清 PNG
        </button>
      </div>
      <div className="bg-[#FAFAF8] p-3">
        <svg ref={svgRef} viewBox="0 0 800 360" className="h-auto w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="800" height="360" fill="#FAFAF8" />
          <rect x="12" y="12" width="776" height="336" rx="12" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
          {item.kind === "flow_treasury" && (
            <g fontFamily="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">
              <text x="40" y="54" fontSize="18" fontWeight="700" fill="#111827">海外美元稳定币的「美债利差」资金闭环</text>
              <text x="40" y="76" fontSize="12" fill="#6B7280">商业模式拆解示意 · 仅作海外金融机制观察</text>

              <rect x="44" y="112" width="174" height="110" rx="10" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.5" />
              <text x="131" y="144" textAnchor="middle" fontSize="15" fontWeight="700" fill="#1E3A8A">海外持币人</text>
              <text x="131" y="168" textAnchor="middle" fontSize="12" fill="#374151">交出 1 美元现金</text>
              <text x="131" y="188" textAnchor="middle" fontSize="12" fill="#1D4ED8">换取 1 枚零息代币</text>
              <text x="131" y="208" textAnchor="middle" fontSize="11" fill="#6B7280">利息收益 = 0%</text>

              <path d="M224 167 L286 167" stroke="#64748B" strokeWidth="2.5" />
              <polygon points="286,161 298,167 286,173" fill="#64748B" />
              <text x="258" y="156" textAnchor="middle" fontSize="11" fill="#475569">1:1 储备</text>

              <rect x="302" y="112" width="196" height="110" rx="10" fill="#F0FDF4" stroke="#16A34A" strokeWidth="1.5" />
              <text x="400" y="144" textAnchor="middle" fontSize="15" fontWeight="700" fill="#14532D">稳定币发行商</text>
              <text x="400" y="168" textAnchor="middle" fontSize="12" fill="#374151">大比例配置短期美债</text>
              <text x="400" y="188" textAnchor="middle" fontSize="12" fill="#15803D">持有规模曾超 $1000 亿</text>
              <text x="400" y="208" textAnchor="middle" fontSize="11" fill="#6B7280">员工仅百余人 · 极低成本</text>

              <path d="M504 167 L566 167" stroke="#64748B" strokeWidth="2.5" />
              <polygon points="566,161 578,167 566,173" fill="#64748B" />
              <text x="538" y="156" textAnchor="middle" fontSize="11" fill="#475569">买入国债</text>

              <rect x="582" y="112" width="174" height="110" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
              <text x="669" y="144" textAnchor="middle" fontSize="15" fontWeight="700" fill="#78350F">美国短期国债</text>
              <text x="669" y="168" textAnchor="middle" fontSize="12" fill="#374151">持续产生无风险利息</text>
              <text x="669" y="188" textAnchor="middle" fontSize="12" fill="#B45309">利息全额归发行商所有</text>
              <text x="669" y="208" textAnchor="middle" fontSize="11" fill="#6B7280">2024 自报净利约 $130 亿</text>

              <rect x="44" y="248" width="712" height="60" rx="8" fill="#F8FAFC" stroke="#CBD5E1" strokeDasharray="4 3" />
              <text x="64" y="273" fontSize="13" fontWeight="700" fill="#0F172A">核心矛盾（高利率双刃剑）：</text>
              <text x="64" y="294" fontSize="12" fill="#475569">利率越高 → 发行商单美元利息越高，但持币人「零息持有」的机会成本越大 → 资金赎回流向传统货基/美债。</text>
              <text x="748" y="334" textAnchor="end" fontSize="11" fill="#9CA3AF">制图：看得懂的李 · 员工 8</text>
            </g>
          )}

          {item.kind === "bar_capex" && (
            <g fontFamily="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">
              <text x="40" y="54" fontSize="18" fontWeight="700" fill="#111827">高利率环境下的双向拉扯：宏观利率锚 vs 稳定币收缩</text>
              <text x="40" y="76" fontSize="12" fill="#6B7280">公开宏观数据与海外稳定币供应量对照（仅作机制观察）</text>

              <line x1="80" y1="265" x2="730" y2="265" stroke="#CBD5E1" strokeWidth="1.5" />
              <rect x="120" y="135" width="94" height="130" rx="6" fill="#0F766E" />
              <text x="167" y="124" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0F766E">4.3%</text>
              <text x="167" y="288" textAnchor="middle" fontSize="12" fill="#374151">美国 Q3 GDP</text>
              <text x="167" y="305" textAnchor="middle" fontSize="11" fill="#6B7280">上修后增速</text>

              <rect x="285" y="165" width="94" height="100" rx="6" fill="#D97706" />
              <text x="332" y="154" textAnchor="middle" fontSize="14" fontWeight="700" fill="#B45309">3.3%</text>
              <text x="332" y="288" textAnchor="middle" fontSize="12" fill="#374151">10 月核心 PCE</text>
              <text x="332" y="305" textAnchor="middle" fontSize="11" fill="#6B7280">两年来新高</text>

              <rect x="450" y="115" width="94" height="150" rx="6" fill="#BE123C" />
              <text x="497" y="104" textAnchor="middle" fontSize="14" fontWeight="700" fill="#BE123C">-$81亿</text>
              <text x="497" y="288" textAnchor="middle" fontSize="12" fill="#374151">近 60 天收缩</text>
              <text x="497" y="305" textAnchor="middle" fontSize="11" fill="#6B7280">主流美元稳定币</text>

              <rect x="615" y="185" width="94" height="80" rx="6" fill="#475569" />
              <text x="662" y="174" textAnchor="middle" fontSize="14" fontWeight="700" fill="#334155">0%</text>
              <text x="662" y="288" textAnchor="middle" fontSize="12" fill="#374151">持币人利息</text>
              <text x="662" y="305" textAnchor="middle" fontSize="11" fill="#6B7280">机会成本拉大</text>
              <text x="748" y="334" textAnchor="end" fontSize="11" fill="#9CA3AF">制图：看得懂的李 · 员工 8</text>
            </g>
          )}

          {item.kind === "flow_orbital" && (
            <g fontFamily="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">
              <text x="40" y="54" fontSize="18" fontWeight="700" fill="#111827">地面智算中心 vs 轨道太空算力：五维硬约束对比</text>
              <rect x="44" y="84" width="340" height="222" rx="10" fill="#F8FAFC" stroke="#94A3B8" />
              <text x="64" y="114" fontSize="15" fontWeight="700" fill="#1E293B">传统地面智算中心</text>
              <text x="64" y="146" fontSize="12.5" fill="#334155">• 电力接入：北美核心区并网排队 3–5 年</text>
              <text x="64" y="176" fontSize="12.5" fill="#334155">• 散热与水耗：制冷占能耗 ~28%，日耗淡水大</text>
              <text x="64" y="206" fontSize="12.5" fill="#334155">• 运维便捷度：坏卡 10 分钟拔插更换，成本低</text>
              <text x="64" y="236" fontSize="12.5" fill="#334155">• 网络延迟：本地毫秒级，适合高频商业服务</text>
              <text x="64" y="266" fontSize="12.5" fill="#334155">• 定位判断：未来 5–10 年绝对主力</text>

              <rect x="416" y="84" width="340" height="222" rx="10" fill="#EFF6FF" stroke="#2563EB" />
              <text x="436" y="114" fontSize="15" fontWeight="700" fill="#1E3A8A">轨道太空数据中心（SpaceX 路线）</text>
              <text x="436" y="146" fontSize="12.5" fill="#1E40AF">• 电力获取：太阳同步轨道 24h 连续太阳能</text>
              <text x="436" y="176" fontSize="12.5" fill="#1E40AF">• 散热方案：太空真空辐射散热，零淡水消耗</text>
              <text x="436" y="206" fontSize="12.5" fill="#1E40AF">• 运维硬约束：抗辐射芯片贵，坏件难以更换</text>
              <text x="436" y="236" fontSize="12.5" fill="#1E40AF">• 网络协同：直连星链激光链路，星上边缘计算</text>
              <text x="436" y="266" fontSize="12.5" fill="#1E40AF">• 定位判断：切入特种遥感与跨洲推理增量</text>
              <text x="748" y="334" textAnchor="end" fontSize="11" fill="#9CA3AF">制图：看得懂的李 · 员工 8</text>
            </g>
          )}

          {item.kind === "bar_security" && (
            <g fontFamily="system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif">
              <text x="40" y="54" fontSize="18" fontWeight="700" fill="#111827">大型传统数据中心典型电力去向拆解</text>
              <text x="40" y="76" fontSize="12" fill="#6B7280">散热与供电损耗合计占近四成能耗，倒逼液冷与新能源方案升级</text>

              <text x="60" y="140" fontSize="13" fontWeight="600" fill="#111827">IT 算力设备（GPU / 服务器）</text>
              <rect x="270" y="122" width="360" height="26" rx="5" fill="#0F766E" />
              <text x="642" y="140" fontSize="13" fontWeight="700" fill="#0F766E">~62%</text>

              <text x="60" y="196" fontSize="13" fontWeight="600" fill="#111827">制冷与液冷散热系统</text>
              <rect x="270" y="178" width="168" height="26" rx="5" fill="#D97706" />
              <text x="450" y="196" fontSize="13" fontWeight="700" fill="#B45309">~28%</text>

              <text x="60" y="252" fontSize="13" fontWeight="600" fill="#111827">UPS 变配电与其他损耗</text>
              <rect x="270" y="234" width="60" height="26" rx="5" fill="#64748B" />
              <text x="342" y="252" fontSize="13" fontWeight="700" fill="#475569">~10%</text>
              <text x="748" y="334" textAnchor="end" fontSize="11" fill="#9CA3AF">制图：看得懂的李 · 员工 8</text>
            </g>
          )}
        </svg>
      </div>
    </figure>
  );
}

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<DraftArticle[]>(() => loadLocal(STORAGE_KEY, INITIAL_DRAFTS));
  const [activeId, setActiveId] = useState<string>(drafts[0]?.id ?? "");
  const [copyToast, setCopyToast] = useState<string | null>(null);
  const [showManualCheck, setShowManualCheck] = useState(false);
  const [manualText, setManualText] = useState("");
  const [genTopic, setGenTopic] = useState("");
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [liveNews, setLiveNews] = useState<{ updatedAt: string; fetchedSources: number; totalSources: number; items: Array<{ id: string; title: string; summary: string; source: string }> } | null>(null);
  const [refreshingFeeds, setRefreshingFeeds] = useState(false);

  const loadLiveNews = () => {
    fetch("/api/studio/live-news")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) setLiveNews(d); })
      .catch(() => {});
  };

  useEffect(() => {
    loadLiveNews();
    fetch("/api/studio/state")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { drafts?: DraftArticle[] } | null) => {
        if (d?.drafts?.length) {
          setDrafts(d.drafts);
          setActiveId(d.drafts[0]!.id);
        }
      })
      .catch(() => {});
  }, []);

  const triggerRefresh = async () => {
    if (refreshingFeeds) return;
    setRefreshingFeeds(true);
    try {
      await fetch("/api/studio/refresh-feeds", { method: "POST" });
      loadLiveNews();
      setCopyToast("已完成 19 个信源实时抓取与 Gemini 精选更新");
      setTimeout(() => setCopyToast(null), 3000);
    } finally {
      setRefreshingFeeds(false);
    }
  };

  const active = drafts.find((d) => d.id === activeId) ?? drafts[0]!;

  const generateNewDraft = async (overrideTopic?: string, overrideNotes?: string) => {
    const topicText = (overrideTopic ?? genTopic).trim();
    if (!topicText || genLoading) return;
    setGenLoading(true);
    setGenError(null);
    try {
      const res = await fetch("/api/studio/generate-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topicText, category: "商业逻辑 · 深度拆解", notes: overrideNotes || "" }),
      });
      const data = (await res.json()) as { ok?: boolean; draft?: DraftArticle; error?: string };
      if (!res.ok || !data.draft) throw new Error(data.error || "生成失败，请确认云端已配置 LLM_API_KEY");
      const next = [data.draft, ...drafts];
      setDrafts(next);
      saveLocal(STORAGE_KEY, next);
      setActiveId(data.draft.id);
      if (!overrideTopic) setGenTopic("");
      setCopyToast("员工 7 已完成 ≥1,200 字深度长文生成");
      setTimeout(() => setCopyToast(null), 3000);
    } catch (e) {
      setGenError(e instanceof Error ? e.message : String(e));
    } finally {
      setGenLoading(false);
    }
  };

  const updateDraft = (patch: Partial<DraftArticle>) => {
    const next = drafts.map((d) => (d.id === active.id ? { ...d, ...patch } : d));
    setDrafts(next);
    saveLocal(STORAGE_KEY, next);
  };

  const bodyPlain = useMemo(
    () => active.sections.map((s) => `${s.heading}\n${s.paragraphs.join("\n")}`).join("\n\n"),
    [active],
  );
  const chineseCount = useMemo(() => countChineseChars(bodyPlain), [bodyPlain]);
  const readMinutes = Math.max(2, Math.ceil(chineseCount / 400));
  const lengthPassed = chineseCount >= MIN_CHINESE_CHARS;

  const fullText = useMemo(
    () => `${active.selectedTitle}\n${active.digest}\n\n${bodyPlain}\n\n${active.disclaimer}`,
    [active, bodyPlain],
  );

  const compliance = useMemo(() => runComplianceCheck(fullText), [fullText]);
  const manualCompliance = useMemo(() => (manualText.trim() ? runComplianceCheck(manualText) : null), [manualText]);

  const copyForWeChat = async () => {
    const html = `
      <section style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;font-size:16px;line-height:1.85;color:#1f2937;">
        <p style="font-size:13px;color:#6b7280;margin-bottom:18px;"><strong>摘要：</strong>${active.digest}</p>
        ${active.sections
          .map(
            (s) => `
          <h2 style="font-size:18px;font-weight:700;color:#111827;border-left:4px solid #176b75;padding-left:10px;margin:26px 0 12px;">${s.heading}</h2>
          ${s.paragraphs.map((p) => `<p style="margin:0 0 14px;">${p}</p>`).join("")}
        `,
          )
          .join("")}
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;" />
        <p style="font-size:13px;color:#6b7280;"><em>${active.disclaimer}</em></p>
      </section>
    `.trim();

    try {
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([html], { type: "text/html" }),
            "text/plain": new Blob([fullText], { type: "text/plain" }),
          }),
        ]);
      } else {
        await navigator.clipboard.writeText(fullText);
      }
      setCopyToast("已复制公众号富文本排版，可直接粘贴到公众号草稿箱");
      setTimeout(() => setCopyToast(null), 3000);
    } catch {
      setCopyToast("复制失败，请手动选中复制");
      setTimeout(() => setCopyToast(null), 2500);
    }
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <div className="text-xs font-medium tracking-wide text-accent">工作 · 待发布深度长文库（硬标准：正文 ≥ 1,200 中文字符，深度选题 1,800–2,500 字）</div>
          <h1 className="mt-1 text-2xl font-bold text-ink">今日精选文章</h1>
          <p className="mt-1 text-sm text-ink-3">按「现象切口 → 拆账本 → 利益博弈 → 历史对照 → 风险边界」五层讲透，配齐原创插图、事实核对清单与员工 5 合规预检。</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowManualCheck((v) => !v)}
            className="rounded-lg border border-line bg-bg-elevated px-3.5 py-2 text-sm font-medium text-ink hover:bg-bg-sunk"
          >
            {showManualCheck ? "收起手动合规体检" : "员工 5 · 手动粘贴稿件体检"}
          </button>
          <Link
            to="/office"
            className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            去虚拟办公室调教员工
          </Link>
        </div>
      </div>

      {showManualCheck && (
        <div className="mb-6 rounded-xl border border-line bg-bg-elevated p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-sm font-semibold text-ink">员工 5 · 公众号合规风控总监（手动粘贴体检）</div>
            <span className="text-xs text-ink-3">检查微信红线：禁投资引导 / 禁币圈行情 / 防名誉侵权 / 去 AI 腔</span>
          </div>
          <textarea
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            rows={5}
            placeholder="把你在别处写好的标题或正文粘贴到这里，员工 5 会立刻标出高危红线词与 AI 腔套话……"
            className="w-full rounded-lg border border-line bg-bg p-3 text-sm text-ink outline-none focus:border-accent"
          />
          {manualCompliance && (
            <div className="mt-3 rounded-lg border border-line bg-bg p-3">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs ${
                    manualCompliance.level === "safe"
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : manualCompliance.level === "caution"
                        ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  }`}
                >
                  合规分 {manualCompliance.score}
                </span>
                <span className="text-ink">{manualCompliance.summary}</span>
              </div>
              {manualCompliance.hits.length > 0 && (
                <ul className="mt-2.5 space-y-2 text-xs">
                  {manualCompliance.hits.map((h, idx) => (
                    <li key={idx} className="rounded-md border border-line bg-bg-elevated p-2.5">
                      <span className="font-semibold text-rose-600 dark:text-rose-400">[{h.category}]</span> 命中「<strong>{h.matched}</strong>」
                      <div className="mt-1 text-ink-3">上下文：{h.snippet}</div>
                      <div className="mt-0.5 text-ink">建议：{h.advice}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {/* 云端大模型一键生成深度长文条 + 实时真实热点快选 */}
      <div className="mb-5 rounded-xl border border-line bg-bg-elevated p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-ink">
            员工 7 · 实时热点转深度长文（每 30 分钟自动抓 19 源{liveNews ? ` · 已抓 ${liveNews.fetchedSources}/${liveNews.totalSources} 源 · 更新于 ${liveNews.updatedAt}` : ""}）
          </span>
          <button
            type="button"
            disabled={refreshingFeeds}
            onClick={triggerRefresh}
            className="rounded-md border border-line bg-bg px-2.5 py-1 text-[11px] font-medium text-accent hover:bg-bg-sunk disabled:opacity-50"
          >
            {refreshingFeeds ? "正在抓最新信源…" : "立即刷新信源"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            value={genTopic}
            onChange={(e) => setGenTopic(e.target.value)}
            placeholder="输入任意选题，或直接点击下方刚刚抓到的真实热点一键转深度长文……"
            className="min-w-[260px] flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-accent"
          />
          <button
            type="button"
            disabled={genLoading || !genTopic.trim()}
            onClick={() => void generateNewDraft()}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {genLoading ? "员工 7 撰写中…" : "AI 生成深度长文"}
          </button>
        </div>
        {liveNews?.items?.length ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="self-center text-[11px] text-ink-3">实时热点一键转长文：</span>
            {liveNews.items.slice(0, 5).map((n) => (
              <button
                key={n.id}
                type="button"
                disabled={genLoading}
                onClick={() => void generateNewDraft(n.title, n.summary)}
                className="max-w-[260px] truncate rounded-full border border-line bg-bg px-2.5 py-1 text-[11px] text-ink hover:border-accent hover:text-accent disabled:opacity-50"
                title={`点击让员工 7 把「${n.title}」写成 ≥1500 字深度长文`}
              >
                + {n.title}
              </button>
            ))}
          </div>
        ) : null}
        {genError && <div className="mt-2 text-xs text-rose-600 dark:text-rose-400">{genError}</div>}
      </div>

      {/* 待发布深度长文列表 */}
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        {drafts.map((d) => {
          const isSelected = d.id === active.id;
          const chars = countChineseChars(d.sections.map((s) => `${s.heading}\n${s.paragraphs.join("\n")}`).join("\n"));
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setActiveId(d.id)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                isSelected ? "border-accent bg-accent/5" : "border-line bg-bg-elevated hover:bg-bg-sunk"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs text-ink-3">
                <span>{d.date} · {d.category}</span>
                <span className="rounded-full border border-line px-2 py-0.5 font-medium text-ink">{d.status}</span>
              </div>
              <div className="mt-1.5 line-clamp-2 text-base font-bold text-ink">{d.selectedTitle}</div>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-3">
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">约 {chars} 字</span>
                <span>· {d.sections.length} 个深度小节</span>
                <span>· {d.illustrations.length} 张配图</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* 主审阅区 */}
      <div className="grid gap-6 lg:grid-cols-[1fr_310px]">
        <article className="rounded-xl border border-line bg-bg-elevated p-5 sm:p-6">
          {/* 顶部篇幅质检条 + 状态操作 */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  lengthPassed
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                正文 {chineseCount} 中文字符 {lengthPassed ? "· 深度达标 (≥1200)" : "· 偏短需扩深"}
              </span>
              <span className="text-xs text-ink-3">预计阅读 {readMinutes} 分钟</span>
            </div>
            <button
              type="button"
              onClick={copyForWeChat}
              className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
            >
              一键复制公众号排版
            </button>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink-3">发布状态：</span>
            {(["待审核", "已微调", "已发布", "已弃用"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => updateDraft({ status: st })}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  active.status === st ? "bg-accent text-white" : "border border-line bg-bg text-ink-3 hover:text-ink"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {copyToast && (
            <div className="mb-4 rounded-lg bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {copyToast}
            </div>
          )}

          {/* 备选标题 */}
          <div className="mb-4">
            <div className="mb-1.5 text-xs font-medium text-ink-3">备选标题（点击切换）：</div>
            <div className="flex flex-col gap-1.5">
              {active.titleOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => updateDraft({ selectedTitle: opt })}
                  className={`rounded-lg border px-3 py-1.5 text-left text-xs transition-colors ${
                    active.selectedTitle === opt
                      ? "border-accent bg-accent/10 font-semibold text-ink"
                      : "border-line bg-bg text-ink-3 hover:text-ink"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <h2 className="mt-5 text-xl font-bold leading-snug text-ink">{active.selectedTitle}</h2>
          <p className="mt-2 rounded-lg bg-bg-sunk px-3.5 py-2.5 text-sm text-ink-3">
            <strong className="text-ink">摘要：</strong>
            {active.digest}
          </p>

          <div className="mt-6 space-y-6">
            {active.sections.map((sec, idx) => {
              const ill = sec.illustrationId ? active.illustrations.find((i) => i.id === sec.illustrationId) : null;
              return (
                <section key={idx}>
                  <h3 className="mb-3 border-l-4 border-accent pl-3 text-lg font-bold text-ink">{sec.heading}</h3>
                  <div className="space-y-3.5 text-[15px] leading-[1.85] text-ink">
                    {sec.paragraphs.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </div>
                  {ill && <EditorialIllustration item={ill} />}
                </section>
              );
            })}
          </div>

          <div className="mt-6 border-t border-line pt-4 text-xs text-ink-3">
            <strong className="text-ink">封面图构思（员工 8）：</strong>
            {active.coverPrompt}
          </div>
          <div className="mt-2 text-xs italic text-ink-3">{active.disclaimer}</div>
        </article>

        {/* 右侧：员工 5 合规预检 + 员工 6 事实核对清单 */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-ink">员工 5 · 合规预检</div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  compliance.level === "safe"
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : compliance.level === "caution"
                      ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                }`}
              >
                {compliance.score} 分
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-3">{compliance.summary}</p>
            {compliance.hits.length > 0 && (
              <div className="mt-3 space-y-2">
                {compliance.hits.map((h, i) => (
                  <div key={i} className="rounded-lg border border-line bg-bg p-2.5 text-xs">
                    <div className="font-semibold text-amber-600 dark:text-amber-400">
                      {h.category} · 「{h.matched}」
                    </div>
                    <div className="mt-1 text-ink-3">{h.advice}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="text-sm font-bold text-ink">员工 6 · 发布前事实核对</div>
            <p className="mt-1 text-xs text-ink-3">发公众号前逐条勾选核实数字与出处：</p>
            <ul className="mt-3 space-y-2.5">
              {active.factChecks.map((fc, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={Boolean(fc.checked)}
                    onChange={(e) => {
                      const nextChecks = active.factChecks.map((item, i) =>
                        i === idx ? { ...item, checked: e.target.checked } : item,
                      );
                      updateDraft({ factChecks: nextChecks });
                    }}
                    className="mt-0.5 accent-accent"
                  />
                  <div>
                    <div className={fc.checked ? "text-ink-4 line-through" : "text-ink"}>{fc.fact}</div>
                    <div className="text-[11px] text-ink-3">出处：{fc.source}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
