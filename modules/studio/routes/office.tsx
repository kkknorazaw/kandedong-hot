import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  DEFAULT_AGENTS,
  loadLocal,
  runComplianceCheck,
  saveLocal,
  type AgentStatus,
  type StudioAgent,
} from "../data";

export function meta() {
  return [{ title: "虚拟办公室（10 位像素 AI 员工联动台） · 看得懂" }];
}

const STORAGE_KEY = "kandedong_studio_agents_v2";

type LightMode = "Day" | "Evening" | "Night";

const STATUS_META: Record<AgentStatus, { label: string; color: string; dot: string }> = {
  Working: { label: "Working", color: "#A855F7", dot: "bg-purple-500" },
  Browsing: { label: "Browsing", color: "#10B981", dot: "bg-emerald-500" },
  Auditing: { label: "Auditing", color: "#EF4444", dot: "bg-rose-500" },
  Thinking: { label: "Thinking", color: "#F59E0B", dot: "bg-amber-500" },
  Idle: { label: "Idle", color: "#64748B", dot: "bg-slate-400" },
};

const DESK_POSITIONS: Array<{ x: number; y: number }> = [
  // 紫色地毯（左上 4 工位）
  { x: 255, y: 156 },
  { x: 318, y: 124 },
  { x: 318, y: 190 },
  { x: 382, y: 156 },
  // 红色地毯（左下 2 工位：风控与事实核验）
  { x: 185, y: 266 },
  { x: 248, y: 300 },
  // 蓝色地毯（右上 2 工位：长文与插图）
  { x: 478, y: 214 },
  { x: 540, y: 248 },
  // 绿色地毯（右下 2 工位：一图看懂与安全）
  { x: 600, y: 280 },
  { x: 660, y: 312 },
];

/** 清晰锐利的像素风员工小人仔（10 人各有发型、服装、眼镜/耳机/领带/连帽衫配饰，带打字/审核/思考/喝咖啡动效）。 */
function PixelEmployee({
  agent,
  x,
  y,
  selected,
  tick,
  showBubble,
}: {
  agent: StudioAgent;
  x: number;
  y: number;
  selected: boolean;
  tick: number;
  showBubble: boolean;
}) {
  const px = agent.pixel;
  const meta = STATUS_META[agent.status];
  const bob = agent.status === "Working" || agent.status === "Browsing" ? (tick % 2 === 0 ? 0 : -1.5) : 0;
  const armOffset = agent.status === "Working" ? (tick % 2 === 0 ? -1.5 : 1.5) : 0;

  // Idle 状态走到圆形讨论桌旁边喝咖啡休息
  const renderX = agent.status === "Idle" ? 344 + (agent.number % 3) * 20 : x;
  const renderY = agent.status === "Idle" ? 308 : y;

  return (
    <g transform={`translate(${renderX}, ${renderY + bob})`} shapeRendering="crispEdges">
      {/* 选中高亮脚底光环 */}
      {selected && (
        <ellipse cx="0" cy="18" rx="22" ry="11" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="4 3" />
      )}
      {/* 像素投影 */}
      <ellipse cx="0" cy="18" rx="10" ry="4.5" fill="rgba(0,0,0,0.45)" />

      {/* 腿 / 裤子 */}
      <rect x="-5" y="10" width="4" height="7" fill="#1E293B" />
      <rect x="1" y="10" width="4" height="7" fill="#1E293B" />

      {/* 身体 / 衣服 */}
      <rect x="-7" y="-1" width="14" height="12" fill={px.shirt} />
      {px.tie && <rect x="-1" y="1" width="2" height="8" fill={px.accent} />}
      {px.hoodie && <rect x="-6" y="-2" width="12" height="3" fill={px.accent} />}

      {/* 左右像素手臂（Working 时交替敲键盘，Idle 时端咖啡杯） */}
      <rect x="-10" y={1 + armOffset} width="3" height="7" fill={px.shirt} />
      <rect x="-10" y={7 + armOffset} width="3" height="2" fill={px.skin} />
      <rect x="7" y={1 - armOffset} width="3" height="7" fill={px.shirt} />
      <rect x="7" y={7 - armOffset} width="3" height="2" fill={px.skin} />

      {/* Idle 端像素咖啡杯 */}
      {agent.status === "Idle" && (
        <g transform="translate(10, 4)">
          <rect x="0" y="0" width="5" height="6" fill="#F8FAFC" />
          <rect x="1" y="1" width="3" height="2" fill="#78350F" />
          <rect x="5" y="1" width="2" height="3" fill="#CBD5E1" />
        </g>
      )}

      {/* 像素头部 */}
      <rect x="-6" y="-13" width="12" height="12" fill={px.skin} />
      {/* 像素头发 */}
      <rect x="-7" y="-16" width="14" height="5" fill={px.hair} />
      <rect x="-7" y="-12" width="2" height="4" fill={px.hair} />
      <rect x="5" y="-12" width="2" height="4" fill={px.hair} />

      {/* 眼睛 */}
      <rect x="-4" y="-8" width="2" height="2" fill="#0F172A" />
      <rect x="2" y="-8" width="2" height="2" fill="#0F172A" />

      {/* 眼镜 */}
      {px.glasses && (
        <g>
          <rect x="-5" y="-9" width="4" height="4" fill="none" stroke="#0F172A" strokeWidth="1" />
          <rect x="1" y="-9" width="4" height="4" fill="none" stroke="#0F172A" strokeWidth="1" />
          <rect x="-1" y="-7" width="2" height="1" fill="#0F172A" />
        </g>
      )}

      {/* 头戴式耳机（设计师专属） */}
      {px.headphones && (
        <g>
          <rect x="-8" y="-12" width="2" height="6" fill={px.accent} />
          <rect x="6" y="-12" width="2" height="6" fill={px.accent} />
          <rect x="-6" y="-17" width="12" height="2" fill={px.accent} />
        </g>
      )}

      {/* 工号小标 */}
      <rect x="-7" y="19" width="14" height="11" rx="2" fill="#0F172A" stroke={meta.color} strokeWidth="1" />
      <text x="0" y="27.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#F8FAFC">
        {agent.number}
      </text>

      {/* 状态气泡（选中或巡检脉冲时显示） */}
      {showBubble && (
        <g transform="translate(0, -34)">
          <rect x="-44" y="-2" width="88" height="17" rx="4" fill="#0F172A" stroke={meta.color} strokeWidth="1.2" />
          <text x="0" y="9.5" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#F8FAFC">
            {px.bubble}
          </text>
        </g>
      )}
    </g>
  );
}

export default function VirtualOfficePage() {
  const [agents, setAgents] = useState<StudioAgent[]>(() => loadLocal(STORAGE_KEY, DEFAULT_AGENTS));
  const [selectedId, setSelectedId] = useState<string>(agents[4]?.id ?? agents[0]!.id);
  const [lightMode, setLightMode] = useState<LightMode>("Night");
  const [running, setRunning] = useState(true);
  const [tick, setTick] = useState(0);
  const [showAllBubbles, setShowAllBubbles] = useState(true);
  const [saveTip, setSaveTip] = useState<string | null>(null);
  const [auditInput, setAuditInput] = useState("");
  const [activityLog, setActivityLog] = useState<Array<{ time: string; text: string }>>([
    { time: "08:00", text: "员工 1（总编）完成《第 1 期 · 财经科技日报》编排 → /daily" },
    { time: "08:14", text: "员工 7 + 员工 8 产出 2 篇 ≥1,800 字深度长文与 4 张高清插图 → /drafts" },
    { time: "08:22", text: "员工 9 完成 3 套不同版式《一图看懂》长图（薄荷表/十宫格/全景分层）→ /infographics" },
    { time: "08:26", text: "员工 5（合规风控总监）完成全部待发内容红线体检，0 处高危项" },
  ]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setTick((t) => t + 1), 800);
    return () => clearInterval(timer);
  }, [running]);

  const active = agents.find((a) => a.id === selectedId) ?? agents[0]!;
  const auditReport = useMemo(() => (auditInput.trim() ? runComplianceCheck(auditInput) : null), [auditInput]);

  const updateAgent = (id: string, patch: Partial<StudioAgent>) => {
    const next = agents.map((a) => (a.id === id ? { ...a, ...patch } : a));
    setAgents(next);
    saveLocal(STORAGE_KEY, next);
    void fetch("/api/studio/agents", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agents: next }),
    }).catch(() => {});
  };

  const runCycleOnce = async () => {
    const nowStr = new Date().toTimeString().slice(0, 5);
    setActivityLog((prev) => [{ time: nowStr, text: "已触发全员 10 位员工真实巡检：正在并发抓取 19 个 RSS 并调用 Gemini 精选…" }, ...prev.slice(0, 9)]);
    try {
      const res = await fetch("/api/studio/refresh-feeds", { method: "POST" });
      const data = (await res.json()) as { fetchedSources?: number; count?: number; updatedAt?: string };
      setActivityLog((prev) => [
        { time: new Date().toTimeString().slice(0, 5), text: `真实巡检完成：抓取 ${data.fetchedSources ?? 0} 个信源，更新 ${data.count ?? 0} 条实时中文精选（${data.updatedAt ?? ""}）` },
        ...prev.slice(0, 9),
      ]);
    } catch {
      setActivityLog((prev) => [{ time: nowStr, text: "实时刷新请求未响应，保持当前缓存数据" }, ...prev.slice(0, 9)]);
    }
    setShowAllBubbles(true);
  };

  const resetDefaults = () => {
    setAgents(DEFAULT_AGENTS);
    saveLocal(STORAGE_KEY, DEFAULT_AGENTS);
    setSaveTip("已恢复 10 位像素员工默认职责配置");
    setTimeout(() => setSaveTip(null), 2200);
  };

  const bgPalette =
    lightMode === "Day"
      ? { canvas: "#0F172A", floor: "#C89B6E", floorSide: "#9C734B", glow: 0.25 }
      : lightMode === "Evening"
        ? { canvas: "#0B1020", floor: "#9B6F4B", floorSide: "#734F34", glow: 0.55 }
        : { canvas: "#060B14", floor: "#724F35", floorSide: "#4D3321", glow: 0.9 };

  const elapsedSec = Math.floor((tick * 800) / 1000);
  const formatClock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <div className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 lg:py-8">
      {/* 顶部栏 */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B1220] px-4 py-3 text-slate-100">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-2 text-base font-bold">
            <span className="inline-block size-2.5 rounded-full bg-emerald-400" />
            虚拟办公室 · 10 位像素 AI 员工联动台
          </span>
          <span className="text-xs text-slate-400">
            {running ? `协同运行中 ${formatClock(elapsedSec)}` : "已暂停"} · 点击任意像素小人仔微调职责
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAllBubbles((b) => !b)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
          >
            {showAllBubbles ? "隐藏气泡" : "显示气泡"}
          </button>
          <div className="flex overflow-hidden rounded-lg border border-slate-700 text-xs">
            {(["Day", "Evening", "Night"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setLightMode(m)}
                className={`px-2.5 py-1 font-medium ${lightMode === m ? "bg-sky-500 text-slate-950" : "bg-slate-900 text-slate-300 hover:bg-slate-800"}`}
              >
                {m === "Day" ? "白天" : m === "Evening" ? "黄昏" : "夜间"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={runCycleOnce}
            className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400"
          >
            让全员巡检一轮
          </button>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              running ? "bg-rose-600 text-white hover:bg-rose-500" : "bg-emerald-600 text-white hover:bg-emerald-500"
            }`}
          >
            {running ? "暂停" : "恢复"}
          </button>
        </div>
      </div>

      {/* 主体 */}
      <div className="grid gap-5 lg:grid-cols-[1.35fr_0.9fr]">
        <div className="space-y-5">
          {/* 3D 等角像素虚拟办公室 */}
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#060B14] p-3 text-slate-100">
            <div className="mb-2 flex items-center justify-between px-1 text-xs text-slate-400">
              <span>3D 等角虚拟办公室 · 10 位独立像素小人仔（Idle 员工自动去讨论桌喝咖啡）</span>
              <span>点击小人仔聚焦</span>
            </div>

            <svg viewBox="0 0 860 475" className="h-auto w-full rounded-lg" style={{ background: bgPalette.canvas }}>
              <defs>
                <filter id="screenGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* 等角木地板 */}
              <polygon points="430,36 800,226 430,432 60,226" fill={bgPalette.floor} stroke="#2B1D12" strokeWidth="2" />
              <polygon points="60,226 430,432 430,448 60,242" fill={bgPalette.floorSide} />
              <polygon points="800,226 430,432 430,448 800,242" fill="#3B2618" />

              {/* 四块部门彩色地毯 */}
              <polygon points="318,88 442,154 318,224 194,154" fill="#6D28D9" fillOpacity="0.6" stroke="#A78BFA" strokeOpacity="0.5" />
              <polygon points="215,220 310,272 215,326 120,272" fill="#BE123C" fillOpacity="0.6" stroke="#FDA4AF" strokeOpacity="0.5" />
              <polygon points="508,170 604,222 508,274 412,222" fill="#1D4ED8" fillOpacity="0.6" stroke="#93C5FD" strokeOpacity="0.5" />
              <polygon points="628,236 724,288 628,340 532,288" fill="#15803D" fillOpacity="0.6" stroke="#86EFAC" strokeOpacity="0.5" />

              {/* 圆形讨论桌 / 咖啡角 */}
              <ellipse cx="365" cy="322" rx="34" ry="20" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
              <circle cx="332" cy="322" r="6" fill="#1E293B" />
              <circle cx="398" cy="322" r="6" fill="#1E293B" />
              <circle cx="365" cy="346" r="6" fill="#1E293B" />

              {/* 玻璃会议室 */}
              <polygon points="485,305 585,358 495,408 395,355" fill="#38BDF8" fillOpacity="0.12" stroke="#7DD3FC" strokeOpacity="0.65" strokeWidth="1.5" />
              <polygon points="395,355 495,408 495,362 395,309" fill="#38BDF8" fillOpacity="0.08" stroke="#7DD3FC" strokeOpacity="0.5" />
              <polygon points="585,358 495,408 495,362 585,312" fill="#38BDF8" fillOpacity="0.06" stroke="#7DD3FC" strokeOpacity="0.45" />
              <polygon points="490,338 538,363 496,386 448,361" fill="#FDE68A" stroke="#92400E" strokeWidth="1" />

              {/* 10 张办公桌 + 发光屏幕 + 10 位像素员工小人仔 */}
              {agents.slice(0, 10).map((agent, idx) => {
                const pos = DESK_POSITIONS[idx]!;
                const meta = STATUS_META[agent.status];
                const isSelected = agent.id === active.id;
                const screenPulse = agent.status === "Working" || agent.status === "Auditing" ? (tick % 2 === 0 ? 1 : 0.65) : 0.5;
                return (
                  <g key={agent.id} onClick={() => setSelectedId(agent.id)} className="cursor-pointer">
                    {/* 办公桌 */}
                    <polygon
                      points={`${pos.x},${pos.y - 12} ${pos.x + 26},${pos.y + 2} ${pos.x},${pos.y + 16} ${pos.x - 26},${pos.y + 2}`}
                      fill="#E5C8A8"
                      stroke="#5C4028"
                      strokeWidth="1.2"
                    />
                    {/* 发光电脑显示器 */}
                    <rect
                      x={pos.x - 10}
                      y={pos.y - 20}
                      width="20"
                      height="13"
                      rx="2"
                      fill={meta.color}
                      fillOpacity={(0.35 + bgPalette.glow * 0.65) * screenPulse}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                      filter="url(#screenGlow)"
                    />
                    {/* 像素小人仔 */}
                    <PixelEmployee
                      agent={agent}
                      x={pos.x}
                      y={pos.y + 12}
                      selected={isSelected}
                      tick={tick}
                      showBubble={isSelected || (showAllBubbles && (idx % 3 === tick % 3))}
                    />
                  </g>
                );
              })}
            </svg>

            {/* 图例 */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-slate-400">
              <div className="flex flex-wrap gap-3">
                {(Object.keys(STATUS_META) as AgentStatus[]).map((st) => (
                  <span key={st} className="flex items-center gap-1.5">
                    <span className={`inline-block size-2 rounded-full ${STATUS_META[st].dot}`} />
                    {STATUS_META[st].label}
                  </span>
                ))}
              </div>
              <button type="button" onClick={resetDefaults} className="text-slate-400 hover:text-slate-200">
                重置默认职责
              </button>
            </div>
          </div>

          {/* 10 人团队列表 */}
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-bold text-ink">Team · 团队（10 人）</div>
              <span className="text-xs text-ink-3">点击成员聚焦像素小人仔并微调职责</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {agents.map((a) => {
                const on = a.id === active.id;
                const meta = STATUS_META[a.status];
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors ${
                      on ? "border-accent bg-accent/10" : "border-line bg-bg hover:bg-bg-sunk"
                    }`}
                  >
                    <span
                      className="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: a.pixel.shirt }}
                    >
                      {a.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-bold text-ink">
                          {a.name} · {a.role}
                        </span>
                        <span className="shrink-0 rounded-full border border-line px-1.5 py-0.5 text-[10px] text-ink-3">
                          {meta.label}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-ink-3">{a.currentTask}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 最近协作日志 */}
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="mb-2 text-sm font-bold text-ink">真实任务协同日志</div>
            <ul className="space-y-1.5 text-xs text-ink-3">
              {activityLog.map((log, i) => (
                <li key={i} className="flex gap-2">
                  <span className="shrink-0 font-mono text-accent">{log.time}</span>
                  <span className="text-ink">{log.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 右侧：当前员工微调 + 员工 5 独立合规预检口 */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-accent">{active.department} · 工位 #{active.number}</div>
                <h2 className="text-base font-bold text-ink">
                  {active.name} · {active.role}
                </h2>
              </div>
              <select
                value={active.status}
                onChange={(e) => updateAgent(active.id, { status: e.target.value as AgentStatus })}
                className="rounded-lg border border-line bg-bg px-2 py-1 text-xs font-medium text-ink"
              >
                {(Object.keys(STATUS_META) as AgentStatus[]).map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {active.capabilities.map((cap) => (
                <span key={cap} className="rounded bg-bg-sunk px-2 py-0.5 text-[11px] text-ink-3">
                  {cap}
                </span>
              ))}
            </div>

            {active.lastOutputTitle && active.lastOutputLink && (
              <div className="mt-3 rounded-lg border border-line bg-bg p-2.5 text-xs">
                <div className="text-ink-3">最近产出（点击直达）：</div>
                <Link to={active.lastOutputLink} className="mt-0.5 block font-semibold text-accent hover:underline">
                  → {active.lastOutputTitle}
                </Link>
              </div>
            )}

            <label className="mt-3 block text-xs font-medium text-ink-3">
              岗位名称（可随时细化）
              <input
                value={active.role}
                onChange={(e) => updateAgent(active.id, { role: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
              />
            </label>

            <label className="mt-3 block text-xs font-medium text-ink-3">
              当前任务描述
              <input
                value={active.currentTask}
                onChange={(e) => updateAgent(active.id, { currentTask: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
              />
            </label>

            <label className="mt-3 block text-xs font-medium text-ink-3">
              专属 Prompt / 职责说明（自动保存，阶段 2 接入模型直接生效）
              <textarea
                rows={4}
                value={active.prompt}
                onChange={(e) => updateAgent(active.id, { prompt: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line bg-bg p-2.5 text-xs leading-relaxed text-ink outline-none focus:border-accent"
              />
            </label>

            {saveTip && <div className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">{saveTip}</div>}
          </div>

          {/* 员工 5 专属：独立合规风控手动导入端口 */}
          <div className="rounded-xl border border-line bg-bg-elevated p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-ink">员工 5 · 公众号合规预检口</div>
              <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                红线防封
              </span>
            </div>
            <p className="mt-1 text-xs text-ink-3">
              把任意待发稿件粘贴进来，员工 5 自动检查投资引导、币圈行情、名誉侵权和 AI 腔词：
            </p>
            <textarea
              rows={5}
              value={auditInput}
              onChange={(e) => setAuditInput(e.target.value)}
              placeholder="粘贴标题或正文草稿（例如试试输入“抄底”“降维打击”查看拦截效果）……"
              className="mt-2.5 w-full rounded-lg border border-line bg-bg p-2.5 text-xs text-ink outline-none focus:border-accent"
            />
            {auditReport && (
              <div className="mt-3 rounded-lg border border-line bg-bg p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">预检得分：{auditReport.score} / 100</span>
                  <span
                    className={`font-semibold ${
                      auditReport.level === "safe"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : auditReport.level === "caution"
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {auditReport.level === "safe" ? "通过" : auditReport.level === "caution" ? "建议微调" : "高危拦截"}
                  </span>
                </div>
                <p className="mt-1 text-ink-3">{auditReport.summary}</p>
                {auditReport.hits.length > 0 && (
                  <ul className="mt-2 space-y-1.5">
                    {auditReport.hits.map((h, i) => (
                      <li key={i} className="rounded border border-line bg-bg-elevated p-2">
                        <span className="font-semibold text-rose-600 dark:text-rose-400">[{h.category}]</span> 「{h.matched}」
                        <div className="mt-0.5 text-ink-3">{h.advice}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
