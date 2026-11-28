import { defineModule } from "@aihot/contracts/modules";

export const studioModule = defineModule({
  name: "studio",
  pages: [
    { path: "drafts", file: "routes/drafts.tsx", id: "studio-drafts" },
    { path: "infographics", file: "routes/infographics.tsx", id: "studio-infographics" },
    { path: "office", file: "routes/office.tsx", id: "studio-office" },
  ],
  apiPaths: [/^\/api\/studio(?:\/|$)/],
});
