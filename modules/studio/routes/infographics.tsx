import { useEffect, useMemo, useRef, useState } from "react";
import {
  INITIAL_INFOGRAPHICS,
  loadLocal,
  runComplianceCheck,
  saveLocal,
  type InfographicPost,
  type InfographicTemplate,
} from "../data";
import {
  HISTORICAL_INFOGRAPHIC_PROMPTS,
  resolveEntityImageUrl,
} from "../brand-logos";

export function meta() {
  return [{ title: "一图看懂（3 大爆款真 Logo 海报版式） · 看得懂" }];
}

const STORAGE_KEY = "kandedong_studio_infographics_v4";

/** 极简黑白金融线稿兜底图标（无 Logo 时使用，彻底禁用 Emoji）。 */
function LineArtFallback({ size = 22, color = "#334155" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="10" width="18" height="11" rx="1.5" />
      <path d="M2 10l10-7 10 7" />
      <path d="M8 14v3M12 14v3M16 14v3" />
    </svg>
  );
}

/** 真实官方 Logo / 产品图槽位（支持点击上传本地图片、粘贴图片 URL 或修改品牌域名）。 */
function BrandLogoSlot({
  name,
  domain,
  imageUrl,
  size = 44,
  shape = "circle",
  borderColor = "#d6cfc2",
  onEdit,
}: {
  name: string;
  domain?: string;
  imageUrl?: string;
  size?: number;
  shape?: "circle" | "rounded";
  borderColor?: string;
  onEdit?: () => void;
}) {
  const src = resolveEntityImageUrl(name, domain, imageUrl);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <button
      type="button"
      onClick={onEdit}
      title="点击更换真实官方 Logo 或上传产品/人物实拍图"
      className={`group relative shrink-0 overflow-hidden bg-white flex items-center justify-center transition hover:ring-2 hover:ring-sky-500 ${
        shape === "circle" ? "rounded-full" : "rounded-md"
      }`}
      style={{ width: size, height: size, border: `1.5px solid ${borderColor}` }}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          crossOrigin="anonymous"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain p-1"
        />
      ) : (
        <LineArtFallback size={Math.round(size * 0.5)} />
      )}
      {onEdit && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/55 text-[9px] font-bold text-white opacity-0 transition group-hover:opacity-100">
          换图
        </span>
      )}
    </button>
  );
}

/** 品牌角标（支持一键切换 看得懂的李 / 看不懂的SOL）。 */
function CreatorBadge({ brandMode, dark = false }: { brandMode: "li" | "sol"; dark?: boolean }) {
  const name = brandMode === "li" ? "看得懂的李" : "看不懂的SOL";
  const handle = brandMode === "li" ? "@Web3.Chas00" : "@DtDt666";
  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
      style={{
        background: dark ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.92)",
        border: dark ? "1px solid rgba(255,255,255,0.22)" : "1px solid #c9c0b1",
        color: dark ? "#f8fafc" : "#1f1f1f",
      }}
    >
      <span
        className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black"
        style={{ background: "#f59e0b", color: "#111827" }}
      >
        {brandMode === "li" ? "李" : "S"}
      </span>
      <span className="leading-tight text-left">
        <span className="block text-[10px] font-extrabold">{name}</span>
        <span className="block text-[9px] opacity-75">{handle}</span>
      </span>
    </div>
  );
}

/** 极淡对角防盗水印层。 */
function DiagonalWatermark({ text, dark = false }: { text: string; dark?: boolean }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
      aria-hidden="true"
    >
      <div
        className="whitespace-nowrap text-5xl font-black tracking-[0.22em]"
        style={{
          transform: "rotate(-28deg)",
          color: dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.045)",
        }}
      >
        {text} &nbsp;&nbsp; {text}
      </div>
    </div>
  );
}

// ── Canvas 2x 高清导出工具（预加载全部真实同源 Logo，零跨域污染） ────────────────────────

function loadImgSafe(url: string | null): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxW: number,
  lineH: number,
  maxLines = 4,
): number {
  let line = "";
  let cy = y;
  let lines = 0;
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxW && line.length > 0) {
      lines++;
      if (lines >= maxLines) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, cy);
        return cy + lineH;
      }
      ctx.fillText(line, x, cy);
      line = ch;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineH;
  }
  return cy;
}

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawContainedLogo(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  size: number,
  circle = true,
  borderColor = "#d6cfc2",
) {
  ctx.save();
  if (circle) {
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2, size / 2, 0, Math.PI * 2);
  } else {
    drawRoundedRect(ctx, x, y, size, size, 8);
  }
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderColor;
  ctx.stroke();
  ctx.clip();
  if (img) {
    const pad = Math.round(size * 0.14);
    const avail = size - pad * 2;
    const scale = Math.min(avail / img.width, avail / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
  }
  ctx.restore();
}

async function exportPosterPng(post: InfographicPost, brandMode: "li" | "sol", showDiagonal: boolean) {
  const W = 1200;
  const H = 1600;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fontSans = '"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif';
  const brandName = brandMode === "li" ? "看得懂的李" : "看不懂的SOL";
  const brandHandle = brandMode === "li" ? "@Web3.Chas00" : "@DtDt666";

  const drawTopBrandBadge = (x: number, y: number, dark: boolean) => {
    ctx.save();
    drawRoundedRect(ctx, x, y, 210, 56, 28);
    ctx.fillStyle = dark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.92)";
    ctx.fill();
    ctx.strokeStyle = dark ? "rgba(255,255,255,0.28)" : "#c9c0b1";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 28, y + 28, 20, 0, Math.PI * 2);
    ctx.fillStyle = "#f59e0b";
    ctx.fill();
    ctx.fillStyle = "#111827";
    ctx.font = `900 20px ${fontSans}`;
    ctx.textAlign = "center";
    ctx.fillText(brandMode === "li" ? "李" : "S", x + 28, y + 35);
    ctx.textAlign = "left";
    ctx.fillStyle = dark ? "#f8fafc" : "#1f1f1f";
    ctx.font = `800 18px ${fontSans}`;
    ctx.fillText(brandName, x + 58, y + 26);
    ctx.fillStyle = dark ? "rgba(248,250,252,0.72)" : "#666666";
    ctx.font = `600 14px ${fontSans}`;
    ctx.fillText(brandHandle, x + 58, y + 46);
    ctx.restore();
  };

  const drawWatermark = (dark: boolean) => {
    if (showDiagonal) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate((-28 * Math.PI) / 180);
      ctx.fillStyle = dark ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.045)";
      ctx.font = `900 84px ${fontSans}`;
      ctx.textAlign = "center";
      ctx.fillText(`${brandHandle}   ${brandHandle}`, 0, 0);
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = dark ? "rgba(255,255,255,0.45)" : "#666666";
    ctx.font = `600 18px ${fontSans}`;
    ctx.textAlign = "left";
    ctx.fillText(post.footerSource.slice(0, 48), 52, H - 36);
    ctx.textAlign = "right";
    ctx.fillStyle = dark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.45)";
    ctx.font = `700 19px ${fontSans}`;
    ctx.fillText(post.watermark || "公众号 · Web3.Chas00", W - 52, H - 36);
    ctx.restore();
  };

  if (post.template === "navy_pyramid" && post.pyramidItems?.length) {
    // ── 样式 ①：深海蓝四层金字塔 ──
    const grad = ctx.createRadialGradient(W / 2, 260, 80, W / 2, H / 2, 1050);
    grad.addColorStop(0, "#1e3a6e");
    grad.addColorStop(0.58, "#0d1b38");
    grad.addColorStop(1, "#070e20");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 预加载全部 10 个真实官方 Logo
    const imgs = await Promise.all(
      post.pyramidItems.map((it) => loadImgSafe(resolveEntityImageUrl(it.name || it.enName, it.domain, it.imageUrl))),
    );

    drawTopBrandBadge(W - 260, 42, true);
    ctx.fillStyle = "#cbd5e1";
    ctx.font = `700 28px ${fontSans}`;
    ctx.textAlign = "center";
    ctx.fillText(post.kicker || "一图看懂", W / 2, 108);
    ctx.fillStyle = "#38bdf8";
    ctx.font = `900 72px ${fontSans}`;
    ctx.fillText(post.mainTitle, W / 2, 192);
    ctx.fillStyle = "#94a3b8";
    ctx.font = `500 22px ${fontSans}`;
    ctx.fillText(post.subtitleBar.slice(0, 42), W / 2, 236);

    const tiers = [
      { items: post.pyramidItems.slice(0, 1), y: 290, h: 220, xStart: 365, totalW: 470, bg: "#bae6fd" },
      { items: post.pyramidItems.slice(1, 3), y: 530, h: 220, xStart: 270, totalW: 660, bg: "#e0f2fe" },
      { items: post.pyramidItems.slice(3, 6), y: 770, h: 220, xStart: 165, totalW: 870, bg: "#f0f9ff" },
      { items: post.pyramidItems.slice(6, 10), y: 1010, h: 230, xStart: 52, totalW: 1096, bg: "#ffffff" },
    ];

    let imgIdx = 0;
    tiers.forEach((tier) => {
      const gap = 16;
      const cardW = (tier.totalW - gap * (tier.items.length - 1)) / tier.items.length;
      tier.items.forEach((it, j) => {
        const cx = tier.xStart + j * (cardW + gap);
        drawRoundedRect(ctx, cx, tier.y, cardW, tier.h, 14);
        ctx.fillStyle = tier.bg;
        ctx.fill();
        ctx.strokeStyle = "rgba(186,230,253,0.85)";
        ctx.lineWidth = 2;
        ctx.stroke();

        // NO.X
        ctx.fillStyle = "#db2777";
        ctx.font = `900 22px ${fontSans}`;
        ctx.textAlign = "center";
        ctx.fillText(`NO.${it.rank}`, cx + cardW / 2, tier.y + 32);

        // 真官方 Logo
        drawContainedLogo(ctx, imgs[imgIdx] ?? null, cx + cardW / 2 - 28, tier.y + 42, 56, true, "#bae6fd");
        imgIdx++;

        // 名称与数据
        ctx.fillStyle = "#0f172a";
        ctx.font = `900 ${tier.items.length >= 4 ? 22 : 26}px ${fontSans}`;
        ctx.fillText(it.name.slice(0, 10), cx + cardW / 2, tier.y + 128);
        ctx.fillStyle = "#475569";
        ctx.font = `600 16px ${fontSans}`;
        ctx.fillText(it.region.slice(0, 14), cx + cardW / 2, tier.y + 154);
        ctx.fillStyle = "#0369a1";
        ctx.font = `800 17px ${fontSans}`;
        ctx.fillText(it.metric.slice(0, 16), cx + cardW / 2, tier.y + 182);
        ctx.fillStyle = "#334155";
        ctx.font = `500 15px ${fontSans}`;
        ctx.fillText(it.tag.slice(0, 14), cx + cardW / 2, tier.y + 206);
      });
    });

    // 两侧白卡注解 + 底部双注解
    const callouts = post.pyramidCallouts ?? [];
    const drawCalloutBox = (c: { heading: string; body: string }, x: number, y: number, w: number, h: number) => {
      drawRoundedRect(ctx, x, y, w, h, 12);
      ctx.fillStyle = "rgba(255,255,255,0.96)";
      ctx.fill();
      ctx.textAlign = "left";
      ctx.fillStyle = "#0369a1";
      ctx.font = `800 18px ${fontSans}`;
      ctx.fillText(c.heading.slice(0, 12), x + 16, y + 32);
      ctx.fillStyle = "#1e293b";
      ctx.font = `500 16px ${fontSans}`;
      wrapCanvasText(ctx, c.body, x + 16, y + 58, w - 32, 23, 5);
    };
    const l1 = callouts.find((c) => c.tier === 1 && c.side === "left");
    const r1 = callouts.find((c) => c.tier === 1 && c.side === "right");
    const l2 = callouts.find((c) => c.tier === 2 && c.side === "left");
    const r2 = callouts.find((c) => c.tier === 2 && c.side === "right");
    if (l1) drawCalloutBox(l1, 52, 310, 290, 180);
    if (r1) drawCalloutBox(r1, W - 342, 310, 290, 180);
    if (l2) drawCalloutBox(l2, 52, 550, 200, 180);
    if (r2) drawCalloutBox(r2, W - 252, 550, 200, 180);

    const bottoms = callouts.filter((c) => c.side === "bottom").slice(0, 2);
    bottoms.forEach((b, idx) => {
      drawCalloutBox(b, 52 + idx * 560, 1275, 536, 195);
    });
    drawWatermark(true);
  } else if (post.template === "black_table" && post.blackTableGroups?.length) {
    // ── 样式 ③：黑顶高对比多维分组大表 ──
    ctx.fillStyle = "#faf8f4";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, W, 168);

    // 左上白框「一图看懂」
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 36, 86, 94);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 32px ${fontSans}`;
    ctx.textAlign = "center";
    ctx.fillText("一图", 91, 76);
    ctx.fillText("看懂", 91, 114);

    ctx.textAlign = "left";
    ctx.font = `900 44px ${fontSans}`;
    ctx.fillText(post.mainTitle.slice(0, 18), 156, 86);
    ctx.fillStyle = "#a3a3a3";
    ctx.font = `500 20px ${fontSans}`;
    ctx.fillText(post.subtitleBar.slice(0, 42), 156, 124);
    drawTopBrandBadge(W - 252, 54, true);

    const allRows = post.blackTableGroups.flatMap((g) => g.rows);
    const rowImgs = await Promise.all(
      allRows.map((r) => loadImgSafe(resolveEntityImageUrl(r.entity, r.domain, r.imageUrl))),
    );

    const tableX = 44;
    const tableY = 196;
    const colW = [52, 236, 210, 190, 152, 146, 126];
    const headers = post.blackTableHeaders ?? ["方案 / 机构", "底层机制", "准入门槛", "效率速度", "综合成本", "合规评价"];
    ctx.fillStyle = "#111111";
    ctx.fillRect(tableX, tableY, colW.reduce((a, b) => a + b, 0), 54);
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 20px ${fontSans}`;
    let hx = tableX + colW[0]!;
    headers.forEach((h, idx) => {
      ctx.textAlign = idx === 5 ? "center" : "left";
      ctx.fillText(h, idx === 5 ? hx + colW[idx + 1]! / 2 : hx + 14, tableY + 34);
      hx += colW[idx + 1]!;
    });

    const totalRowCount = Math.max(allRows.length, 1);
    const rowH = Math.min(118, Math.floor(1100 / totalRowCount));
    let cy = tableY + 54;
    let imgPtr = 0;

    post.blackTableGroups.forEach((grp) => {
      const grpH = grp.rows.length * rowH;
      // 左侧纯黑竖向分类脊
      ctx.fillStyle = "#18181b";
      ctx.fillRect(tableX, cy, colW[0]!, grpH - 2);
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 19px ${fontSans}`;
      ctx.textAlign = "center";
      const chars = Array.from(grp.groupName.slice(0, 6));
      const startTextY = cy + (grpH - chars.length * 24) / 2 + 18;
      chars.forEach((ch, ci) => ctx.fillText(ch, tableX + colW[0]! / 2, startTextY + ci * 24));

      grp.rows.forEach((r, ri) => {
        const ry = cy + ri * rowH;
        ctx.fillStyle = ri % 2 === 1 ? "#fdf4ec" : "#ffffff";
        ctx.fillRect(tableX + colW[0]!, ry, colW.slice(1).reduce((a, b) => a + b, 0), rowH);
        ctx.strokeStyle = "#e5dfd5";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tableX + colW[0]!, ry, colW.slice(1).reduce((a, b) => a + b, 0), rowH);

        let rx = tableX + colW[0]!;
        // Col 1: 真实官方 Logo + 砖红名称
        drawContainedLogo(ctx, rowImgs[imgPtr] ?? null, rx + 12, ry + (rowH - 44) / 2, 44, false, "#e5dfd5");
        imgPtr++;
        ctx.fillStyle = "#b91c1c";
        ctx.font = `800 20px ${fontSans}`;
        ctx.textAlign = "left";
        wrapCanvasText(ctx, r.entity, rx + 66, ry + rowH / 2 - 4, colW[1]! - 74, 24, 2);
        rx += colW[1]!;

        ctx.fillStyle = "#1f2937";
        ctx.font = `600 18px ${fontSans}`;
        wrapCanvasText(ctx, r.mechanism, rx + 12, ry + rowH / 2 - 8, colW[2]! - 20, 24, 2);
        rx += colW[2]!;

        ctx.fillStyle = "#4b5563";
        ctx.font = `500 17px ${fontSans}`;
        wrapCanvasText(ctx, r.threshold, rx + 12, ry + rowH / 2 - 8, colW[3]! - 20, 24, 2);
        rx += colW[3]!;

        ctx.fillStyle = "#111827";
        ctx.font = `600 17px ${fontSans}`;
        wrapCanvasText(ctx, r.speed, rx + 12, ry + rowH / 2 - 8, colW[4]! - 20, 24, 2);
        rx += colW[4]!;

        ctx.fillStyle = "#111827";
        ctx.font = `700 18px ${fontSans}`;
        wrapCanvasText(ctx, r.fee, rx + 12, ry + rowH / 2 - 8, colW[5]! - 20, 24, 2);
        rx += colW[5]!;

        // Col 6: 绿✓ / 红✗ / 黄?
        ctx.textAlign = "center";
        ctx.font = `900 28px ${fontSans}`;
        ctx.fillStyle = r.status === "check" ? "#059669" : r.status === "cross" ? "#dc2626" : "#d97706";
        ctx.fillText(r.status === "check" ? "✓" : r.status === "cross" ? "✗" : "?", rx + colW[6]! / 2, ry + rowH / 2 + 2);
        ctx.fillStyle = "#52525b";
        ctx.font = `600 15px ${fontSans}`;
        ctx.fillText(r.statusNote.slice(0, 6), rx + colW[6]! / 2, ry + rowH / 2 + 28);
      });
      cy += grpH;
    });

    if (post.blackTableTakeaway) {
      drawRoundedRect(ctx, tableX, cy + 20, W - 88, 108, 12);
      ctx.fillStyle = "#fff7ed";
      ctx.fill();
      ctx.strokeStyle = "#fed7aa";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = "#9a3412";
      ctx.font = `800 20px ${fontSans}`;
      ctx.fillText("核心洞察：", tableX + 20, cy + 56);
      ctx.font = `600 19px ${fontSans}`;
      wrapCanvasText(ctx, post.blackTableTakeaway, tableX + 124, cy + 56, W - 236, 28, 3);
    }
    drawWatermark(false);
  } else {
    // ── 样式 ②：复古棉纸「壹–拾」莫兰迪十宫格 ──
    ctx.fillStyle = "#f6f2e9";
    ctx.fillRect(0, 0, W, H);
    // 细腻棉纸颗粒肌理
    ctx.fillStyle = "rgba(120,100,70,0.045)";
    for (let gx = 16; gx < W; gx += 22) {
      for (let gy = 16; gy < H; gy += 22) {
        if ((gx + gy) % 44 === 0) ctx.fillRect(gx, gy, 2, 2);
      }
    }
    ctx.strokeStyle = "#cfc5b4";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // 左上角方框「一图看懂」
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillRect(52, 46, 166, 52);
    ctx.strokeStyle = "#262626";
    ctx.lineWidth = 3;
    ctx.strokeRect(52, 46, 166, 52);
    ctx.fillStyle = "#171717";
    ctx.font = `900 30px ${fontSans}`;
    ctx.textAlign = "center";
    ctx.fillText("一图看懂", 135, 83);
    drawTopBrandBadge(W - 262, 44, false);

    ctx.fillStyle = "#111111";
    ctx.font = `900 66px ${fontSans}`;
    ctx.textAlign = "center";
    ctx.fillText(post.mainTitle.slice(0, 14), W / 2, 182);

    const cards = (post.cards ?? []).slice(0, 10);
    const cardImgs = await Promise.all(
      cards.map((c) => loadImgSafe(resolveEntityImageUrl(`${c.title} ${c.leaders}`, c.domain, c.imageUrl))),
    );

    const startY = 224;
    const cardW = 536;
    const cardH = 242;
    const gapX = 24;
    const gapY = 20;

    cards.forEach((c, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 52 + col * (cardW + gapX);
      const cy = startY + row * (cardH + gapY);

      ctx.fillStyle = "rgba(255,255,255,0.96)";
      ctx.fillRect(cx, cy, cardW, cardH);
      ctx.strokeStyle = c.headerColor;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx, cy, cardW, cardH);

      // 顶条
      ctx.fillStyle = c.headerColor;
      ctx.fillRect(cx, cy, cardW, 50);
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 2;
      ctx.strokeRect(cx + 14, cy + 9, 36, 32);
      ctx.fillStyle = "#ffffff";
      ctx.font = `800 22px ${fontSans}`;
      ctx.textAlign = "center";
      ctx.fillText(c.numeral, cx + 32, cy + 33);
      ctx.font = `900 26px ${fontSans}`;
      ctx.fillText(c.title.slice(0, 14), cx + cardW / 2 + 12, cy + 34);

      // 左侧真实官方 Logo 圆章
      drawContainedLogo(ctx, cardImgs[idx] ?? null, cx + 22, cy + 84, 104, true, c.headerColor);

      // 右侧大白话正文
      ctx.textAlign = "left";
      ctx.fillStyle = "#1f2937";
      ctx.font = `600 21px ${fontSans}`;
      wrapCanvasText(ctx, c.summary, cx + 146, cy + 96, cardW - 166, 30, 4);
      if (c.metricTag) {
        ctx.fillStyle = c.headerColor;
        ctx.font = `800 17px ${fontSans}`;
        ctx.fillText(`● ${c.metricTag}   ${c.leaders ? `| ${c.leaders}` : ""}`, cx + 146, cy + cardH - 18);
      }
    });
    drawWatermark(false);
  }

  const link = document.createElement("a");
  link.download = `${post.mainTitle.replace(/[\\/:*?"<>|]/g, "_")}_看得懂_2x.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export default function InfographicsPage() {
  const [posts, setPosts] = useState<InfographicPost[]>(() => {
    const saved = loadLocal<InfographicPost[]>(STORAGE_KEY, INITIAL_INFOGRAPHICS);
    return Array.isArray(saved) && saved.length ? saved : INITIAL_INFOGRAPHICS;
  });
  const [selectedId, setSelectedId] = useState<string>(posts[0]?.id ?? INITIAL_INFOGRAPHICS[0]!.id);
  const [brandMode, setBrandMode] = useState<"li" | "sol">("li");
  const [showDiagonal, setShowDiagonal] = useState<boolean>(true);
  const [showPrompts, setShowPrompts] = useState<boolean>(false);
  const [liveNews, setLiveNews] = useState<Array<{ id: string; title: string; source: string }>>([]);
  const [genTopic, setGenTopic] = useState("");
  const [genTemplate, setGenTemplate] = useState<InfographicTemplate>("navy_pyramid");
  const [generating, setGenerating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // 单格换图弹窗状态
  const [logoEditor, setLogoEditor] = useState<{
    label: string;
    domain: string;
    imageUrl: string;
    onApply: (next: { domain?: string; imageUrl?: string }) => void;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 4000);
  };

  useEffect(() => {
    saveLocal(STORAGE_KEY, posts);
  }, [posts]);

  useEffect(() => {
    fetch("/api/studio/live-news")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.items)) setLiveNews(d.items.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  const current = useMemo(() => posts.find((p) => p.id === selectedId) ?? posts[0]!, [posts, selectedId]);

  const compliance = useMemo(() => {
    const textParts = [
      current.mainTitle,
      current.subtitleBar,
      current.postIntro,
      ...(current.pyramidItems ?? []).map((x) => `${x.name} ${x.metric} ${x.tag}`),
      ...(current.pyramidCallouts ?? []).map((x) => `${x.heading} ${x.body}`),
      ...(current.cards ?? []).map((x) => `${x.title} ${x.summary} ${x.leaders}`),
      ...(current.blackTableGroups ?? []).flatMap((g) => g.rows.map((r) => `${r.entity} ${r.mechanism} ${r.fee} ${r.statusNote}`)),
    ];
    return runComplianceCheck(textParts.join("\n"));
  }, [current]);

  const updateCurrent = (patch: Partial<InfographicPost>) => {
    setPosts((prev) => prev.map((p) => (p.id === current.id ? { ...p, ...patch, status: "已微调" } : p)));
  };

  const handleGenerate = async (topicOverride?: string, templateOverride?: InfographicTemplate) => {
    const topic = (topicOverride ?? genTopic).trim();
    if (!topic) {
      showToast("请先输入选题或点击上方实时热点标签。");
      return;
    }
    const tpl = templateOverride ?? genTemplate;
    setGenerating(true);
    try {
      const res = await fetch("/api/studio/generate-infographic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, template: tpl }),
      });
      const data = await res.json();
      if (!res.ok || !data.infographic) throw new Error(data.error || "生成失败");
      setPosts((prev) => [data.infographic, ...prev]);
      setSelectedId(data.infographic.id);
      setGenTopic("");
      showToast(`已生成真 Logo 海报《${data.infographic.mainTitle}》，点击任意 Logo 位可换真图！`);
    } catch (e) {
      showToast(`生成失败：${e instanceof Error ? e.message : "请确认本地实时服务已启动"}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportPosterPng(current, brandMode, showDiagonal);
      showToast("已导出 1200×1600 高清 2x PNG（含真实官方 Logo），可直接发公众号贴图！");
    } finally {
      setExporting(false);
    }
  };

  const handleLocalFileUpload = (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file || !logoEditor) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoEditor((prev) => (prev ? { ...prev, imageUrl: reader.result as string } : null));
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="mx-auto max-w-[1220px] px-4 py-6 sm:px-6 lg:py-8">
      {/* 顶栏 */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-accent">
            <span>员工 9 · 一图看懂首席设计师（真 Logo 零 AI 味升级版）</span>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              官方 Logo 自动装配 · 支持每格上传真图
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">一图看懂 · 三大历史爆款版式</h1>
          <p className="mt-1 text-sm text-ink-3">
            1:1 复刻账号转发最高 3 套视觉基因（深海蓝金字塔 31 转发 / 复古棉纸十宫格 26 转发 / 黑顶对比大表 12 转发），点击任意 Logo 位即可换图。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPrompts((v) => !v)}
            className="rounded-lg border border-line bg-bg-elevated px-3 py-2 text-xs font-semibold text-ink hover:bg-bg-sunk"
          >
            {showPrompts ? "收起 10 套历史 Prompt" : "📚 10 套历史制图 Prompt 宝典"}
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExport}
            className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-50"
          >
            {exporting ? "正在合成 2x 真 Logo 海报…" : "⬇ 导出 1200×1600 高清 PNG"}
          </button>
        </div>
      </div>

      {toast && (
        <div className="mb-4 rounded-xl border border-accent/30 bg-accent/10 px-4 py-2.5 text-xs font-medium text-ink">
          {toast}
        </div>
      )}

      {/* 10 套历史制图 Prompt 宝典抽屉 */}
      {showPrompts && (
        <section className="mb-5 rounded-xl border border-accent/30 bg-bg-elevated p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-ink">历史 10 篇「一图看懂」提炼制图 Prompt 宝典</h2>
              <p className="text-xs text-ink-3">基于你公众号最近 10 篇原图视觉与转发数据总结，可直接复制或一键套用对应主力版式。</p>
            </div>
          </div>
          <div className="grid gap-2.5 md:grid-cols-2">
            {HISTORICAL_INFOGRAPHIC_PROMPTS.map((item) => (
              <div key={item.id} className="rounded-lg border border-line bg-bg p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-ink">
                    <span className="mr-1.5 rounded bg-accent/15 px-1.5 py-0.5 text-[10px] text-accent">#{item.num}</span>
                    {item.name}
                  </div>
                  <span className="shrink-0 text-[10px] font-semibold text-amber-600">{item.sharesNote}</span>
                </div>
                <div className="mt-1 text-[11px] text-ink-3">对标原图：{item.refPost}</div>
                <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-ink-2">{item.prompt}</p>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(item.prompt);
                      showToast(`已复制 Prompt #${item.num}（${item.name}）`);
                    }}
                    className="rounded border border-line px-2 py-1 text-[11px] text-ink-2 hover:text-ink"
                  >
                    复制 Prompt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGenTemplate(item.recommendedTemplate);
                      setShowPrompts(false);
                      showToast(`已切换至推荐版式，输入选题即可按 #${item.num} 风格出图`);
                    }}
                    className="rounded bg-accent/15 px-2 py-1 text-[11px] font-semibold text-accent hover:bg-accent/25"
                  >
                    选用此版式
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 实时热点一键做图 + 自定义主题生成条 */}
      <section className="mb-5 rounded-xl border border-line bg-bg-elevated p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={genTopic}
            onChange={(e) => setGenTopic(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
            placeholder="输入任意财经/AI/数字金融主题（如：全球十大资管巨头 / 主流 AI 模型 API 定价对比）…"
            className="min-w-[260px] flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-xs text-ink outline-none focus:border-accent"
          />
          <select
            value={genTemplate}
            onChange={(e) => setGenTemplate(e.target.value as InfographicTemplate)}
            className="rounded-lg border border-line bg-bg px-3 py-2 text-xs font-semibold text-ink outline-none"
          >
            <option value="navy_pyramid">样式 ① · 深海蓝四层金字塔（31转发基因）</option>
            <option value="morandi_grid">样式 ② · 复古棉纸莫兰迪十宫格（26转发基因）</option>
            <option value="black_table">样式 ③ · 黑顶高对比多维大表（12转发基因）</option>
          </select>
          <button
            type="button"
            disabled={generating}
            onClick={() => handleGenerate()}
            className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {generating ? "设计师配真 Logo 出图中…" : "✨ AI 一键出图"}
          </button>
        </div>

        {liveNews.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-ink-3">实时热点一键做图：</span>
            {liveNews.map((n) => (
              <button
                key={n.id}
                type="button"
                disabled={generating}
                onClick={() => handleGenerate(n.title, genTemplate)}
                className="max-w-[240px] truncate rounded-full border border-line bg-bg-sunk px-2.5 py-1 text-[11px] text-ink-2 transition hover:border-accent hover:text-accent"
                title={n.title}
              >
                + {n.title}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 版式切换条 + 品牌角标/水印开关 */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {posts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`rounded-xl border px-3.5 py-2 text-left text-xs transition ${
                p.id === current.id
                  ? "border-accent bg-accent/10 font-bold text-ink ring-1 ring-accent"
                  : "border-line bg-bg-elevated text-ink-2 hover:text-ink"
              }`}
            >
              <div className="text-[10px] font-semibold text-accent">{p.templateLabel}</div>
              <div className="mt-0.5 max-w-[200px] truncate">{p.mainTitle}</div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center rounded-lg border border-line bg-bg-elevated p-1">
            <button
              type="button"
              onClick={() => setBrandMode("li")}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${brandMode === "li" ? "bg-accent text-white" : "text-ink-3"}`}
            >
              看得懂的李
            </button>
            <button
              type="button"
              onClick={() => setBrandMode("sol")}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${brandMode === "sol" ? "bg-accent text-white" : "text-ink-3"}`}
            >
              看不懂的SOL
            </button>
          </div>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-bg-elevated px-2.5 py-1.5 text-[11px] text-ink-2">
            <input type="checkbox" checked={showDiagonal} onChange={(e) => setShowDiagonal(e.target.checked)} className="accent-[var(--accent)]" />
            对角防盗水印
          </label>
        </div>
      </div>

      {/* 主体：左侧 3:4 真实海报画布 + 右侧微调/合规/发文栏 */}
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1 flex justify-center overflow-x-auto pb-2">
          {/* ── 样式 ①：深海蓝四层金字塔 + 两侧白卡注解 ── */}
          {current.template === "navy_pyramid" && current.pyramidItems ? (
            <div
              className="relative flex flex-col justify-between overflow-hidden rounded-xl text-white shadow-2xl"
              style={{
                width: "100%",
                maxWidth: 680,
                minHeight: 880,
                padding: 22,
                background: "radial-gradient(circle at 50% 18%, #1e3a6e 0%, #0d1b38 58%, #070e20 100%)",
              }}
            >
              {showDiagonal && <DiagonalWatermark text={brandMode === "li" ? "@Web3.Chas00" : "@DtDt666"} dark />}
              <div className="relative z-10">
                <div className="flex items-start justify-between">
                  <span style={{ border: "1px solid rgba(56,189,248,0.45)", color: "#7dd3fc", padding: "2px 10px", borderRadius: 4, fontSize: 11, fontWeight: 700 }}>
                    {current.kicker || "一图看懂"}
                  </span>
                  <CreatorBadge brandMode={brandMode} dark />
                </div>
                <div style={{ textAlign: "center", marginTop: 6 }}>
                  <div style={{ fontSize: 13, letterSpacing: "0.26em", color: "#cbd5e1", fontWeight: 600 }}>一图看懂</div>
                  <h2 style={{ fontSize: 34, fontWeight: 900, lineHeight: 1.2, marginTop: 4, color: "#38bdf8", letterSpacing: "-0.01em" }}>
                    {current.mainTitle}
                  </h2>
                  <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{current.subtitleBar}</p>
                </div>

                {/* 4 层实体金字塔 + 左右注解 */}
                <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                  {/* Tier 1 */}
                  <div style={{ display: "grid", gridTemplateColumns: "152px 1fr 152px", alignItems: "center", gap: 10 }}>
                    {(() => {
                      const c = current.pyramidCallouts?.find((x) => x.tier === 1 && x.side === "left");
                      return c ? (
                        <div style={{ background: "#ffffff", color: "#0f172a", borderRadius: 8, padding: 10, fontSize: 10.5, lineHeight: 1.45, boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }}>
                          <div style={{ fontWeight: 800, color: "#0369a1", marginBottom: 3 }}>{c.heading}</div>
                          {c.body}
                        </div>
                      ) : <div />;
                    })()}
                    {current.pyramidItems.slice(0, 1).map((it, idx) => (
                      <div
                        key={it.rank}
                        style={{
                          display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center",
                          borderRadius: "16px 16px 6px 6px", padding: "12px 10px",
                          background: "linear-gradient(180deg,#e0f2fe,#bae6fd)", color: "#0f172a",
                          border: "1.5px solid rgba(186,230,253,0.85)",
                        }}
                      >
                        <div style={{ fontSize: 12, fontWeight: 900, color: "#db2777" }}>NO.{it.rank}</div>
                        <div style={{ margin: "6px 0" }}>
                          <BrandLogoSlot
                            name={it.name}
                            domain={it.domain}
                            imageUrl={it.imageUrl}
                            size={46}
                            borderColor="#7dd3fc"
                            onEdit={() =>
                              setLogoEditor({
                                label: it.name,
                                domain: it.domain || "",
                                imageUrl: it.imageUrl || "",
                                onApply: (next) => {
                                  const nextItems = [...(current.pyramidItems ?? [])];
                                  nextItems[idx] = { ...nextItems[idx]!, ...next };
                                  updateCurrent({ pyramidItems: nextItems });
                                },
                              })
                            }
                          />
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 900 }}>{it.name}</div>
                        <div style={{ fontSize: 10, color: "#475569" }}>{it.region}</div>
                        <div style={{ fontSize: 10.5, fontWeight: 800, color: "#0c4a6e", marginTop: 2 }}>{it.metric}</div>
                        <div style={{ fontSize: 9.5, color: "#334155" }}>{it.tag}</div>
                      </div>
                    ))}
                    {(() => {
                      const c = current.pyramidCallouts?.find((x) => x.tier === 1 && x.side === "right");
                      return c ? (
                        <div style={{ background: "#ffffff", color: "#0f172a", borderRadius: 8, padding: 10, fontSize: 10.5, lineHeight: 1.45, boxShadow: "0 4px 12px rgba(0,0,0,0.2)" }}>
                          <div style={{ fontWeight: 800, color: "#be185d", marginBottom: 3 }}>{c.heading}</div>
                          {c.body}
                        </div>
                      ) : <div />;
                    })()}
                  </div>

                  {/* Tier 2 */}
                  <div style={{ display: "grid", gridTemplateColumns: "112px 1fr 112px", alignItems: "center", gap: 8 }}>
                    {(() => {
                      const c = current.pyramidCallouts?.find((x) => x.tier === 2 && x.side === "left");
                      return c ? (
                        <div style={{ background: "#ffffff", color: "#0f172a", borderRadius: 8, padding: 8, fontSize: 9.5, lineHeight: 1.4, boxShadow: "0 4px 10px rgba(0,0,0,0.18)" }}>
                          <strong style={{ color: "#075985" }}>{c.heading}：</strong>{c.body}
                        </div>
                      ) : <div />;
                    })()}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                      {current.pyramidItems.slice(1, 3).map((it, localIdx) => {
                        const idx = 1 + localIdx;
                        return (
                          <div key={it.rank} style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", borderRadius: 6, padding: 10, background: "#e0f2fe", color: "#0f172a", border: "1px solid rgba(186,230,253,0.8)" }}>
                            <div style={{ fontSize: 11, fontWeight: 900, color: "#db2777" }}>NO.{it.rank}</div>
                            <div style={{ margin: "4px 0" }}>
                              <BrandLogoSlot
                                name={it.name}
                                domain={it.domain}
                                imageUrl={it.imageUrl}
                                size={38}
                                borderColor="#7dd3fc"
                                onEdit={() =>
                                  setLogoEditor({
                                    label: it.name,
                                    domain: it.domain || "",
                                    imageUrl: it.imageUrl || "",
                                    onApply: (next) => {
                                      const nextItems = [...(current.pyramidItems ?? [])];
                                      nextItems[idx] = { ...nextItems[idx]!, ...next };
                                      updateCurrent({ pyramidItems: nextItems });
                                    },
                                  })
                                }
                              />
                            </div>
                            <div style={{ fontSize: 13.5, fontWeight: 900 }}>{it.name}</div>
                            <div style={{ fontSize: 9.5, color: "#475569" }}>{it.region}</div>
                            <div style={{ fontSize: 10, fontWeight: 800, color: "#0c4a6e" }}>{it.metric}</div>
                            <div style={{ fontSize: 9, color: "#334155" }}>{it.tag}</div>
                          </div>
                        );
                      })}
                    </div>
                    {(() => {
                      const c = current.pyramidCallouts?.find((x) => x.tier === 2 && x.side === "right");
                      return c ? (
                        <div style={{ background: "#ffffff", color: "#0f172a", borderRadius: 8, padding: 8, fontSize: 9.5, lineHeight: 1.4, boxShadow: "0 4px 10px rgba(0,0,0,0.18)" }}>
                          <strong style={{ color: "#075985" }}>{c.heading}：</strong>{c.body}
                        </div>
                      ) : <div />;
                    })()}
                  </div>

                  {/* Tier 3 */}
                  <div style={{ display: "grid", gridTemplateColumns: "74px 1fr 74px", alignItems: "center", gap: 8 }}>
                    {(() => {
                      const c = current.pyramidCallouts?.find((x) => x.tier === 3 && x.side === "left");
                      return c ? (
                        <div style={{ background: "rgba(255,255,255,0.96)", color: "#0f172a", borderRadius: 6, padding: 6, fontSize: 9, lineHeight: 1.35 }}>
                          <strong style={{ color: "#075985" }}>{c.heading}</strong>：{c.body}
                        </div>
                      ) : <div />;
                    })()}
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                      {current.pyramidItems.slice(3, 6).map((it, localIdx) => {
                        const idx = 3 + localIdx;
                        return (
                          <div key={it.rank} style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", borderRadius: 6, padding: 8, background: "#f0f9ff", color: "#0f172a", border: "1px solid rgba(186,230,253,0.7)" }}>
                            <div style={{ fontSize: 11, fontWeight: 900, color: "#db2777" }}>NO.{it.rank}</div>
                            <div style={{ margin: "4px 0" }}>
                              <BrandLogoSlot
                                name={it.name}
                                domain={it.domain}
                                imageUrl={it.imageUrl}
                                size={34}
                                borderColor="#bae6fd"
                                onEdit={() =>
                                  setLogoEditor({
                                    label: it.name,
                                    domain: it.domain || "",
                                    imageUrl: it.imageUrl || "",
                                    onApply: (next) => {
                                      const nextItems = [...(current.pyramidItems ?? [])];
                                      nextItems[idx] = { ...nextItems[idx]!, ...next };
                                      updateCurrent({ pyramidItems: nextItems });
                                    },
                                  })
                                }
                              />
                            </div>
                            <div style={{ fontSize: 12, fontWeight: 900 }}>{it.name}</div>
                            <div style={{ fontSize: 9, color: "#475569" }}>{it.region}</div>
                            <div style={{ fontSize: 9.5, fontWeight: 800, color: "#0c4a6e" }}>{it.metric}</div>
                            <div style={{ fontSize: 9, color: "#334155" }}>{it.tag}</div>
                          </div>
                        );
                      })}
                    </div>
                    {(() => {
                      const c = current.pyramidCallouts?.find((x) => x.tier === 3 && x.side === "right");
                      return c ? (
                        <div style={{ background: "rgba(255,255,255,0.96)", color: "#0f172a", borderRadius: 6, padding: 6, fontSize: 9, lineHeight: 1.35 }}>
                          <strong style={{ color: "#075985" }}>{c.heading}</strong>：{c.body}
                        </div>
                      ) : <div />;
                    })()}
                  </div>

                  {/* Tier 4 */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
                    {current.pyramidItems.slice(6, 10).map((it, localIdx) => {
                      const idx = 6 + localIdx;
                      return (
                        <div key={it.rank} style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", borderRadius: 6, padding: 8, background: "#ffffff", color: "#0f172a" }}>
                          <div style={{ fontSize: 11, fontWeight: 900, color: "#db2777" }}>NO.{it.rank}</div>
                          <div style={{ margin: "4px 0" }}>
                            <BrandLogoSlot
                              name={it.name}
                              domain={it.domain}
                              imageUrl={it.imageUrl}
                              size={32}
                              borderColor="#e2e8f0"
                              onEdit={() =>
                                setLogoEditor({
                                  label: it.name,
                                  domain: it.domain || "",
                                  imageUrl: it.imageUrl || "",
                                  onApply: (next) => {
                                    const nextItems = [...(current.pyramidItems ?? [])];
                                    nextItems[idx] = { ...nextItems[idx]!, ...next };
                                    updateCurrent({ pyramidItems: nextItems });
                                  },
                                })
                              }
                            />
                          </div>
                          <div style={{ fontSize: 12, fontWeight: 900 }}>{it.name}</div>
                          <div style={{ fontSize: 9, color: "#64748b" }}>{it.region}</div>
                          <div style={{ fontSize: 9.5, fontWeight: 800, color: "#1e293b" }}>{it.metric}</div>
                          <div style={{ fontSize: 9, color: "#475569" }}>{it.tag}</div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 底部双注解 */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, paddingTop: 4 }}>
                    {(current.pyramidCallouts ?? []).filter((c) => c.side === "bottom").slice(0, 2).map((b, i) => (
                      <div key={i} style={{ background: "rgba(255,255,255,0.96)", color: "#0f172a", borderRadius: 8, padding: 10, fontSize: 10.5, lineHeight: 1.45 }}>
                        <strong style={{ color: i === 0 ? "#075985" : "#be185d" }}>{b.heading}：</strong>
                        {b.body}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between" style={{ marginTop: 14, paddingTop: 10, borderTop: "1px solid rgba(255,255,255,0.12)", fontSize: 10, color: "#94a3b8" }}>
                <span>{current.footerSource}</span>
                <span style={{ fontWeight: 700, color: "rgba(255,255,255,0.55)" }}>{current.watermark}</span>
              </div>
            </div>
          ) : current.template === "black_table" && current.blackTableGroups ? (
            /* ── 样式 ③：黑顶高对比多维分组大表 ── */
            <div
              className="relative flex flex-col justify-between overflow-hidden rounded-xl shadow-2xl"
              style={{ width: "100%", maxWidth: 680, minHeight: 880, backgroundColor: "#faf8f4", color: "#111111", border: "2px solid #18181b" }}
            >
              {showDiagonal && <DiagonalWatermark text={brandMode === "li" ? "@Web3.Chas00" : "@DtDt666"} />}
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3 text-white" style={{ backgroundColor: "#111111", padding: "14px 18px" }}>
                  <div className="flex items-center gap-3">
                    <div style={{ border: "2px solid #ffffff", padding: "2px 6px", textAlign: "center", fontSize: 11, fontWeight: 900, lineHeight: 1.2 }}>
                      一图<br />看懂
                    </div>
                    <div>
                      <h2 style={{ fontSize: 23, fontWeight: 900, letterSpacing: "0.02em", color: "#ffffff", lineHeight: 1.25 }}>{current.mainTitle}</h2>
                      <div style={{ marginTop: 2, fontSize: 10, color: "#a3a3a3" }}>{current.subtitleBar}</div>
                    </div>
                  </div>
                  <CreatorBadge brandMode={brandMode} dark />
                </div>

                <div style={{ padding: 12 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10.5 }}>
                    <thead>
                      <tr style={{ backgroundColor: "#111111", color: "#ffffff" }}>
                        <th style={{ width: 28, padding: "8px 4px" }} />
                        {(current.blackTableHeaders ?? ["方案 / 机构", "底层机制", "准入门槛", "清算速度", "综合成本", "合规评价"]).map((h, i) => (
                          <th key={i} style={{ padding: "8px 6px", textAlign: i === 5 ? "center" : "left", fontWeight: 800 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {current.blackTableGroups.map((grp, gi) =>
                        grp.rows.map((r, ri) => (
                          <tr
                            key={`${gi}-${ri}`}
                            style={{
                              backgroundColor: ri % 2 === 1 ? "#fdf4ec" : "#ffffff",
                              borderBottom: "1px solid #e5dfd5",
                            }}
                          >
                            {ri === 0 && (
                              <td
                                rowSpan={grp.rows.length}
                                style={{
                                  writingMode: "vertical-rl",
                                  backgroundColor: "#18181b",
                                  color: "#ffffff",
                                  textAlign: "center",
                                  fontSize: 10.5,
                                  fontWeight: 900,
                                  letterSpacing: "0.15em",
                                  padding: "6px 3px",
                                  borderBottom: "2px solid #ffffff",
                                }}
                              >
                                {grp.groupName}
                              </td>
                            )}
                            <td style={{ padding: "8px 6px" }}>
                              <div className="flex items-center gap-2">
                                <BrandLogoSlot
                                  name={r.entity}
                                  domain={r.domain}
                                  imageUrl={r.imageUrl}
                                  size={28}
                                  shape="rounded"
                                  borderColor="#e5dfd5"
                                  onEdit={() =>
                                    setLogoEditor({
                                      label: r.entity,
                                      domain: r.domain || "",
                                      imageUrl: r.imageUrl || "",
                                      onApply: (next) => {
                                        const nextGroups = (current.blackTableGroups ?? []).map((g, gIdx) =>
                                          gIdx === gi
                                            ? { ...g, rows: g.rows.map((row, rIdx) => (rIdx === ri ? { ...row, ...next } : row)) }
                                            : g,
                                        );
                                        updateCurrent({ blackTableGroups: nextGroups });
                                      },
                                    })
                                  }
                                />
                                <span style={{ fontWeight: 800, color: "#b91c1c" }}>{r.entity}</span>
                              </div>
                            </td>
                            <td style={{ padding: "8px 6px", color: "#222222" }}>{r.mechanism}</td>
                            <td style={{ padding: "8px 6px", color: "#444444" }}>{r.threshold}</td>
                            <td style={{ padding: "8px 6px", fontWeight: 600, color: "#111111" }}>{r.speed}</td>
                            <td style={{ padding: "8px 6px", fontWeight: 800, color: "#111111" }}>{r.fee}</td>
                            <td style={{ padding: "8px 6px", textAlign: "center" }}>
                              <span
                                style={{
                                  fontSize: 14,
                                  fontWeight: 900,
                                  color: r.status === "check" ? "#059669" : r.status === "cross" ? "#dc2626" : "#d97706",
                                }}
                              >
                                {r.status === "check" ? "✓" : r.status === "cross" ? "✗" : "?"}
                              </span>
                              {r.statusNote && <span style={{ marginLeft: 3, fontSize: 9.5, color: "#555555" }}>{r.statusNote}</span>}
                            </td>
                          </tr>
                        )),
                      )}
                    </tbody>
                  </table>

                  {current.blackTableTakeaway && (
                    <div
                      style={{ marginTop: 12, borderRadius: 8, padding: 12, fontSize: 10.5, lineHeight: 1.55, backgroundColor: "#fff7ed", border: "1px solid #fed7aa", color: "#7c2d12" }}
                    >
                      <strong>核心洞察：</strong>
                      {current.blackTableTakeaway}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between" style={{ padding: "10px 16px", borderTop: "1px solid #e5dfd5", fontSize: 10, color: "#666666" }}>
                <span>{current.footerSource}</span>
                <span style={{ fontWeight: 700, color: "rgba(0,0,0,0.45)" }}>{current.watermark}</span>
              </div>
            </div>
          ) : (
            /* ── 样式 ②：复古棉纸「壹–拾」莫兰迪十宫格 ── */
            <div
              className="relative flex flex-col justify-between overflow-hidden rounded-xl shadow-2xl"
              style={{
                width: "100%",
                maxWidth: 680,
                minHeight: 880,
                padding: 20,
                border: "2px solid #cfc5b4",
                color: "#1f1f1f",
                backgroundColor: "#f6f2e9",
                backgroundImage:
                  "radial-gradient(rgba(120,100,70,0.06) 1px, transparent 0), radial-gradient(rgba(120,100,70,0.04) 1px, transparent 0)",
                backgroundSize: "16px 16px",
                backgroundPosition: "0 0, 8px 8px",
              }}
            >
              {showDiagonal && <DiagonalWatermark text={brandMode === "li" ? "@Web3.Chas00" : "@DtDt666"} />}
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <span style={{ border: "2px solid #262626", background: "rgba(255,255,255,0.88)", padding: "2px 10px", fontSize: 14, fontWeight: 900, letterSpacing: "0.14em" }}>
                    一图看懂
                  </span>
                  <CreatorBadge brandMode={brandMode} />
                </div>
                <h2 style={{ marginTop: 8, marginBottom: 14, textAlign: "center", fontSize: 34, fontWeight: 900, letterSpacing: "0.04em", color: "#111111", lineHeight: 1.2 }}>
                  {current.mainTitle}
                </h2>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                  {(current.cards ?? []).slice(0, 10).map((c, idx) => (
                    <div key={idx} style={{ overflow: "hidden", background: "rgba(255,255,255,0.96)", border: `1.5px solid ${c.headerColor}` }}>
                      <div className="flex items-center gap-2 text-white" style={{ background: c.headerColor, padding: "4px 10px" }}>
                        <span style={{ border: "1px solid rgba(255,255,255,0.85)", padding: "0 4px", fontSize: 11, fontWeight: 800, lineHeight: 1.3 }}>{c.numeral}</span>
                        <span style={{ flex: 1, paddingRight: 16, textAlign: "center", fontSize: 12.5, fontWeight: 900, letterSpacing: "0.03em" }}>{c.title}</span>
                      </div>
                      <div className="flex items-center gap-2.5" style={{ padding: 10 }}>
                        <BrandLogoSlot
                          name={`${c.title} ${c.leaders}`}
                          domain={c.domain}
                          imageUrl={c.imageUrl}
                          size={48}
                          shape="circle"
                          borderColor={c.headerColor}
                          onEdit={() =>
                            setLogoEditor({
                              label: c.title,
                              domain: c.domain || "",
                              imageUrl: c.imageUrl || "",
                              onApply: (next) => {
                                const nextCards = [...(current.cards ?? [])];
                                nextCards[idx] = { ...nextCards[idx]!, ...next };
                                updateCurrent({ cards: nextCards });
                              },
                            })
                          }
                        />
                        <div className="min-w-0 flex-1">
                          <p style={{ fontSize: 10.5, lineHeight: 1.5, color: "#262626" }}>{c.summary}</p>
                          {(c.metricTag || c.leaders) && (
                            <div className="truncate" style={{ marginTop: 4, fontSize: 9.5, fontWeight: 800, color: c.headerColor }}>
                              ● {c.metricTag} {c.leaders ? `| ${c.leaders}` : ""}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between" style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid #d6cfc2", fontSize: 10, color: "#666666" }}>
                <span>{current.footerSource}</span>
                <span style={{ fontWeight: 700, color: "rgba(0,0,0,0.45)" }}>{current.watermark}</span>
              </div>
            </div>
          )}
        </div>

        {/* 右侧控制与合规侧栏 */}
        <aside className="w-full shrink-0 space-y-4 xl:w-[300px]">
          {/* 员工 5 合规体检 */}
          <div className="rounded-xl border border-line bg-bg-elevated p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-ink">员工 5 · 合规预检</span>
              <span className={`rounded-full px-2 py-0.5 font-bold ${compliance.score >= 90 ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-amber-500/15 text-amber-700"}`}>
                {compliance.score} 分
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-3">{compliance.summary}</p>
          </div>

          {/* 快捷文案微调 */}
          <div className="rounded-xl border border-line bg-bg-elevated p-4 space-y-3 text-xs">
            <div className="font-bold text-ink">快捷微调（所见即所得）</div>
            <div>
              <label className="block text-[11px] text-ink-3 mb-1">主标题</label>
              <input
                value={current.mainTitle}
                onChange={(e) => updateCurrent({ mainTitle: e.target.value })}
                className="w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-[11px] text-ink-3 mb-1">副标题 / 一句话导读</label>
              <input
                value={current.subtitleBar}
                onChange={(e) => updateCurrent({ subtitleBar: e.target.value })}
                className="w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-[11px] text-ink-3 mb-1">底部口径声明</label>
              <input
                value={current.footerSource}
                onChange={(e) => updateCurrent({ footerSource: e.target.value })}
                className="w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
              />
            </div>
            <div className="rounded-lg bg-bg-sunk p-2.5 text-[11px] text-ink-3 leading-relaxed">
              💡 <strong>换真图技巧：</strong>鼠标悬停左侧海报里任意一个 Logo 或产品图圆框，点击「换图」，即可直接上传本地产品实拍图、创始人照片或修改官网域名！
            </div>
          </div>

          {/* 公众号贴图配文 */}
          <div className="rounded-xl border border-line bg-bg-elevated p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-ink">公众号「贴图」配套文案</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(`${current.postIntro}\n\n${current.postHashtags.join(" ")}`);
                  showToast("已复制公众号贴图配文与标签！");
                }}
                className="text-[11px] font-semibold text-accent hover:underline"
              >
                一键复制
              </button>
            </div>
            <p className="text-[11px] leading-relaxed text-ink-2">{current.postIntro}</p>
            <div className="flex flex-wrap gap-1">
              {current.postHashtags.map((h) => (
                <span key={h} className="rounded bg-bg-sunk px-2 py-0.5 text-[10px] text-ink-3">{h}</span>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* 单格换真实 Logo / 上传产品图弹窗 */}
      {logoEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: "rgba(0,0,0,0.62)" }}>
          <div
            className="w-full max-w-md rounded-2xl border border-line p-5 shadow-2xl space-y-4"
            style={{ backgroundColor: "var(--surface, #ffffff)", color: "var(--ink, #111827)" }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink">更换「{logoEditor.label}」真实图片 / Logo</h3>
              <button type="button" onClick={() => setLogoEditor(null)} className="text-ink-3 hover:text-ink">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-ink-2 mb-1">方式 1：输入品牌官网域名（自动拉取官方高清 Logo）</label>
                <input
                  value={logoEditor.domain}
                  onChange={(e) => setLogoEditor((p) => (p ? { ...p, domain: e.target.value, imageUrl: "" } : null))}
                  placeholder="例如：nvidia.com / blackrock.com / pingan.com"
                  className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-xs text-ink outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-2 mb-1">方式 2：粘贴任意真实图片链接（产品图/人物照）</label>
                <input
                  value={logoEditor.imageUrl.startsWith("data:") ? "(已选择本地图片文件)" : logoEditor.imageUrl}
                  onChange={(e) => setLogoEditor((p) => (p ? { ...p, imageUrl: e.target.value } : null))}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-xs text-ink outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block font-semibold text-ink-2 mb-1">方式 3：直接上传本地真图（U 卡实拍 / 芯片 / 创始人头像）</label>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleLocalFileUpload} className="hidden" />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-lg border border-dashed border-accent/60 bg-accent/5 py-2.5 text-xs font-semibold text-accent hover:bg-accent/10"
                >
                  📁 选择本地 PNG / JPG 图片
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setLogoEditor(null)}
                className="rounded-lg border border-line px-3.5 py-1.5 text-xs text-ink-2 hover:text-ink"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  logoEditor.onApply({
                    domain: logoEditor.domain.trim() || undefined,
                    imageUrl: logoEditor.imageUrl.trim() || undefined,
                  });
                  setLogoEditor(null);
                  showToast(`已更新「${logoEditor.label}」图片！`);
                }}
                className="rounded-lg bg-accent px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90"
              >
                确认应用
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
