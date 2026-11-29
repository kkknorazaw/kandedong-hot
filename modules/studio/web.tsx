import { defineWebModule } from "@aihot/web/modules";
import { L } from "../../apps/web/app/lib/i18n";

function IconPen({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function IconChart({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2.5" />
      <path d="M3 9h18" />
      <path d="M12 9v12" />
    </svg>
  );
}

function IconOffice({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 21h18" />
      <path d="M5 21V7l7-4 7 4v14" />
      <path d="M9 11h1M14 11h1M9 15h1M14 15h1" />
    </svg>
  );
}

function IconRadar({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 12l6.36-6.36" />
    </svg>
  );
}

export const studioWebModule = defineWebModule({
  name: "studio",
  sidebar: {
    sectionKey: "work",
    section: L("工作", "Workspace"),
    items: [
      { to: "/drafts", label: L("今日精选文章", "Drafts"), icon: IconPen },
      { to: "/infographics", label: L("一图看懂", "Infographics"), icon: IconChart },
      { to: "/office", label: L("虚拟办公室", "Virtual Office"), icon: IconOffice },
      { to: "/radar", label: L("选题雷达", "Editorial Radar"), icon: IconRadar },
    ],
  },
});
