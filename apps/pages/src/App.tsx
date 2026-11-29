import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router";
import { CATEGORIES } from "@aihot/industry/taxonomy";
import topicsJson from "@aihot/industry/topics";
import DraftsPage from "../../../modules/studio/routes/drafts";
import InfographicsPage from "../../../modules/studio/routes/infographics";
import VirtualOfficePage from "../../../modules/studio/routes/office";
import EditorialRadarPage from "../../../modules/studio/routes/radar";
import { bjtDayKey, formatBjtShort, sortItemsByRadar } from "../../../modules/studio/radar-config";

export interface LiveItem {
  id: string;
  title: string;
  summary: string;
  reason: string;
  source: string;
  url: string;
  publishedAt: string;
  displayTime?: string;
  category: string;
  score: number;
  tags: string[];
}

export interface LiveData {
  updatedAt: string;
  sourceCount: number;
  dailyHeadline: string;
  dailyLead: string;
  items: LiveItem[];
}

const FALLBACK_LIVE: LiveData = {
  updatedAt: "2026-11-28 08:00 (北京时间)",
  sourceCount: 19,
  dailyHeadline: "美国核心通胀反弹至 3.3%，高利率正在重塑全球资金与科技基建账本",
  dailyLead: "过去 24 小时，宏观利率与算力基建两条主线同步升温：核心 PCE 反弹推升无风险利率锚，海外稳定币与科技巨头的资本开支都在高利率约束下重新算账。",
  items: [
    {
      id: "init-1",
      title: "美国 10 月核心 PCE 同比升至 3.3%，市场重估美联储 12 月利率路径",
      summary: "美国商务部公布 10 月核心 PCE 物价指数同比上涨 3.3%，创两年来新高；叠加三季度 GDP 上修至 4.3%，利率市场对偏紧立场的定价显著抬升。",
      reason: "核心通胀回升直接推高无风险利率锚，决定未来一个季度全球美元流动性与各类资产的估值压力。",
      source: "CNBC · Economy",
      url: "https://www.cnbc.com/economy/",
      publishedAt: "2026-11-28",
      category: "macro",
      score: 88,
      tags: ["宏观政策", "利率与美债", "美联储"],
    },
    {
      id: "init-2",
      title: "稳定币发行商的商业账本：近 60 天供应缩水 81 亿美元背后的美债利差逻辑",
      summary: "近两个月海外美元稳定币规模收缩明显。拆解储备结构可见，高利率推升短期美债利息收入，却同时抬高零息持有的机会成本。",
      reason: "剥离涨跌噪音后，它本质是一门吸收零息资金、配置短期美债赚利差的传统金融生意。",
      source: "WSJ · Markets",
      url: "https://www.wsj.com/finance",
      publishedAt: "2026-11-28",
      category: "industry",
      score: 85,
      tags: ["商业动态", "海外金融基建"],
    },
    {
      id: "init-3",
      title: "FCC 批准 SpaceX 轨道数据中心卫星部署许可，商业航天切入太空算力基建",
      summary: "美国联邦通信委员会首次为轨道算力基础设施发放牌照，意在缓解地面数据中心电网排队与巨额散热瓶颈。",
      reason: "算力竞争正从 GPU 采购延伸至能源与物理空间，轨道算力一旦跑通成本曲线将改写云基建版图。",
      source: "TechCrunch",
      url: "https://techcrunch.com/",
      publishedAt: "2026-11-28",
      category: "tech-ai",
      score: 84,
      tags: ["科技发布", "商业航天", "算力与芯片"],
    },
    {
      id: "init-4",
      title: "拆解社交账号「好友辅助验证」被绕过路径：为什么高净值从业者更易中招",
      summary: "安全研究复盘指出，攻击者提前数月潜伏目标通讯录与共同群聊，深夜触发异常登录并配合完成好友辅助验证，绕过短信验证码接管账号。",
      reason: "通讯录本身就是数字资产防线的一环，定期清理沉睡好友与隔离业务号比单纯改密码更有效。",
      source: "Krebs on Security",
      url: "https://krebsonsecurity.com/",
      publishedAt: "2026-11-28",
      category: "security",
      score: 82,
      tags: ["防坑指南", "账号与钱包安全"],
    },
  ],
};

function FeedPage({ live }: { live: LiveData }) {
  const [cat, setCat] = useState<string>("all");
  const [onlyToday, setOnlyToday] = useState(false);
  const [q, setQ] = useState("");
  const todayKey = bjtDayKey(new Date().toISOString());
  const sorted = sortItemsByRadar(live.items, "time_desc");
  const filtered = sorted.filter(
    (i) =>
      (cat === "all" || i.category === cat) &&
      (!onlyToday || bjtDayKey(i.publishedAt) === todayKey) &&
      (!q.trim() || i.title.toLowerCase().includes(q.toLowerCase()) || i.summary.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="mx-auto max-w-[920px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
        <div>
          <div className="text-xs font-medium text-accent">
            看得懂 · 严格按发布时间倒序（{live.sourceCount} 个信源 · 最近更新 {live.updatedAt}）
          </div>
          <h1 className="mt-1 text-2xl font-bold text-ink">每日精选</h1>
          <p className="mt-1 text-sm text-ink-3">把钱、科技与商业逻辑讲成人话 · 仅作行业观察，不构成任何投资建议</p>
        </div>
        <div className="flex gap-2">
          <Link to="/drafts" className="rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90">
            去「今日精选文章」
          </Link>
          <Link to="/radar" className="rounded-lg border border-line bg-bg-elevated px-3.5 py-2 text-xs font-medium text-ink hover:bg-bg-sunk">
            选题雷达
          </Link>
        </div>
      </div>

      {/* 筛选栏 */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCat("all")}
            className={`rounded-full px-3 py-1 text-xs font-medium ${cat === "all" ? "bg-accent text-white" : "border border-line bg-bg-elevated text-ink-3 hover:text-ink"}`}
          >
            全部
          </button>
          <button
            type="button"
            onClick={() => setOnlyToday((v) => !v)}
            className={`rounded-full px-3 py-1 text-xs font-medium ${onlyToday ? "bg-emerald-600 text-white" : "border border-line bg-bg-elevated text-ink-3 hover:text-ink"}`}
          >
            只看今日 ({todayKey.slice(5)})
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCat(c.key)}
              className={`rounded-full px-3 py-1 text-xs font-medium ${cat === c.key ? "bg-accent text-white" : "border border-line bg-bg-elevated text-ink-3 hover:text-ink"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="搜关键词…"
          className="w-full rounded-lg border border-line bg-bg-elevated px-3 py-1.5 text-xs text-ink outline-none focus:border-accent sm:w-48"
        />
      </div>

      {/* 条目列表 */}
      <div className="space-y-3.5">
        {filtered.map((item) => (
          <article key={item.id} className="rounded-xl border border-line bg-bg-elevated p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-ink-2">{item.source}</span>
                <span>· {item.displayTime || formatBjtShort(item.publishedAt) || item.publishedAt}</span>
              </div>
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 font-bold text-accent">评分 {item.score}</span>
            </div>
            <h2 className="mt-2 text-base font-bold leading-snug text-ink sm:text-lg">
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                {item.title}
              </a>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{item.summary}</p>
            {item.reason && (
              <div className="mt-3 rounded-lg bg-bg-sunk px-3 py-2 text-xs text-ink-2">
                <strong className="text-accent">为什么值得看：</strong>
                {item.reason}
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.tags.map((t) => (
                <span key={t} className="rounded bg-bg-sunk px-2 py-0.5 text-[11px] text-ink-3">
                  {t}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function DailyPage({ live }: { live: LiveData }) {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="rounded-xl border border-line bg-bg-elevated p-6 sm:p-8">
        <div className="border-b-2 border-ink pb-4 text-center">
          <div className="text-xs font-bold tracking-widest text-accent">看得懂 · 观察台</div>
          <h1 className="mt-1 text-3xl font-black text-ink">财经科技日报</h1>
          <div className="mt-2 text-xs text-ink-3">最近更新：{live.updatedAt} · 收录 {live.items.length} 条精选</div>
        </div>

        <div className="my-6 rounded-xl bg-bg-sunk p-4 sm:p-5">
          <div className="text-xs font-bold text-accent">今日头条导读</div>
          <h2 className="mt-1 text-xl font-bold text-ink">{live.dailyHeadline}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">{live.dailyLead}</p>
        </div>

        <div className="space-y-5">
          {live.items.map((item, idx) => (
            <div key={item.id} className="border-b border-line pb-4 last:border-b-0">
              <div className="text-xs font-semibold text-accent">0{idx + 1} · {item.source}</div>
              <h3 className="mt-1 text-base font-bold text-ink">
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                  {item.title}
                </a>
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{item.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TopicsPage() {
  const data = topicsJson as { groups: Array<{ key: string; name: string; blurb: string }>; topics: Array<{ slug: string; name: string; group: string; definition: string }> };
  return (
    <div className="mx-auto max-w-[960px] px-4 py-6 sm:px-6 lg:py-8">
      <h1 className="text-2xl font-bold text-ink">财经科技主题</h1>
      <p className="mt-1 text-sm text-ink-3">重点机构与巨头、核心赛道、内容形态全览</p>
      <div className="mt-6 space-y-8">
        {data.groups.map((g) => (
          <section key={g.key}>
            <h2 className="text-base font-bold text-ink">{g.name}</h2>
            <p className="text-xs text-ink-3">{g.blurb}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {data.topics
                .filter((t) => t.group === g.key)
                .map((t) => (
                  <div key={t.slug} className="rounded-xl border border-line bg-bg-elevated p-4">
                    <div className="text-sm font-bold text-ink">{t.name}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-3">{t.definition}</p>
                  </div>
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [live, setLive] = useState<LiveData>(FALLBACK_LIVE);
  const [dark, setDark] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    fetch("./data/live.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: LiveData | null) => {
        if (d?.items?.length) setLive(d);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const contentNav = [
    { to: "/", label: "精选", end: true },
    { to: "/daily", label: "财经科技日报" },
    { to: "/topics", label: "主题" },
  ];

  const workNav = [
    { to: "/drafts", label: "今日精选文章" },
    { to: "/infographics", label: "一图看懂" },
    { to: "/office", label: "虚拟办公室" },
    { to: "/radar", label: "选题雷达" },
  ];

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `flex h-10 items-center rounded-lg px-3 text-sm transition-colors ${
      isActive ? "bg-accent/12 font-semibold text-accent" : "font-medium text-ink-3 hover:bg-bg-sunk hover:text-ink"
    }`;

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink lg:flex-row">
      {/* 电脑端左侧栏 */}
      <aside className="sticky top-0 hidden h-dvh w-[196px] shrink-0 flex-col border-r border-line bg-sidebar px-3 py-5 lg:flex">
        <Link to="/" className="mb-5 flex items-center gap-2 px-2 text-xl font-black tracking-tight text-ink">
          <span className="inline-block size-3 rounded-full bg-accent" />
          看得懂
        </Link>

        <div className="flex-1 space-y-5 overflow-y-auto">
          <div>
            <div className="mb-1.5 px-3 text-xs font-medium text-ink-4">内容</div>
            <nav className="space-y-1">
              {contentNav.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>
                  {n.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div>
            <div className="mb-1.5 px-3 text-xs font-medium text-ink-4">工作</div>
            <nav className="space-y-1">
              {workNav.map((n) => (
                <NavLink key={n.to} to={n.to} className={linkCls}>
                  {n.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>

        <div className="border-t border-line pt-3">
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            className="w-full rounded-lg border border-line bg-bg-elevated px-3 py-2 text-xs font-medium text-ink-2 hover:bg-bg-sunk"
          >
            {dark ? "切换浅色外观" : "切换深色外观"}
          </button>
        </div>
      </aside>

      {/* 手机端顶部导航 */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-sidebar px-4 py-3 lg:hidden">
        <Link to="/" className="flex items-center gap-2 text-lg font-black text-ink">
          <span className="inline-block size-2.5 rounded-full bg-accent" />
          看得懂
        </Link>
        <button
          type="button"
          onClick={() => setDark((d) => !d)}
          className="rounded-lg border border-line bg-bg-elevated px-2.5 py-1 text-xs text-ink-2"
        >
          {dark ? "浅色" : "深色"}
        </button>
      </header>

      {/* 主内容区 */}
      <main className="flex-1 pb-20 lg:pb-8">
        <Routes>
          <Route path="/" element={<FeedPage live={live} />} />
          <Route path="/daily" element={<DailyPage live={live} />} />
          <Route path="/topics" element={<TopicsPage />} />
          <Route path="/drafts" element={<DraftsPage />} />
          <Route path="/infographics" element={<InfographicsPage />} />
          <Route path="/office" element={<VirtualOfficePage />} />
          <Route path="/radar" element={<EditorialRadarPage />} />
          <Route path="*" element={<FeedPage live={live} />} />
        </Routes>
      </main>

      {/* 手机端底部 Tab 栏 */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-sidebar py-1.5 text-[11px] lg:hidden">
        {[
          { to: "/", label: "精选" },
          { to: "/daily", label: "日报" },
          { to: "/drafts", label: "文章" },
          { to: "/infographics", label: "一图看懂" },
          { to: "/office", label: "办公室" },
        ].map((t) => {
          const active = loc.pathname === t.to;
          return (
            <Link
              key={t.to}
              to={t.to}
              className={`flex flex-col items-center justify-center py-1 font-medium ${active ? "text-accent font-bold" : "text-ink-3"}`}
            >
              {t.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
