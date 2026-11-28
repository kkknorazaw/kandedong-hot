// The modules this site runs (modules/<name>/, see docs/architecture.md).
import type { ModuleDeclaration } from "@aihot/contracts/modules";
import { studioModule } from "../../modules/studio/module.ts";

export const MODULES: readonly ModuleDeclaration[] = [studioModule];
