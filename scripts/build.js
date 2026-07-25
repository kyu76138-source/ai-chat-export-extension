import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const dist = join(root, "dist");

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });

await cp(join(root, "src", "manifest.json"), join(dist, "manifest.json"));
await cp(join(root, "src", "background"), join(dist, "background"), { recursive: true });
await cp(join(root, "src", "content"), join(dist, "content"), { recursive: true });
await cp(join(root, "src", "popup"), join(dist, "popup"), { recursive: true });
await cp(join(root, "src", "styles"), join(dist, "styles"), { recursive: true });
await cp(join(root, "src", "export"), join(dist, "export"), { recursive: true });
await cp(join(root, "src", "selection"), join(dist, "selection"), { recursive: true });
await cp(join(root, "src", "model"), join(dist, "model"), { recursive: true });
await cp(join(root, "src", "icons"), join(dist, "icons"), { recursive: true });
await cp(join(root, "src", "fonts"), join(dist, "fonts"), { recursive: true });

console.log(`Built extension: ${dist}`);
