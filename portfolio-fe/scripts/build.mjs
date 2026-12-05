import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build, loadEnv } from "vite";

const env = { ...loadEnv("production", process.cwd(), ""), ...process.env };
let initialData;
if (env.PORTFOLIO_PRERENDER_API === "1" && env.VITE_API_BASE_URL) {
  try {
    const response = await fetch(env.VITE_API_BASE_URL.replace(/\/$/, "") + "/portfolio", {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { data } = await response.json();
    if (!data || !Array.isArray(data.projects) || !Array.isArray(data.skills)) throw new Error("Unexpected portfolio response");
    initialData = data;
  } catch (error) {
    console.warn("Could not load public portfolio data for prerendering. Building with the bundled CV.", error.message);
  }
}

await build();
const serverBuild = await mkdtemp(resolve("node_modules", ".portfolio-ssr-"));

try {
  await build({
    build: {
      ssr: "src/entry-server.tsx",
      outDir: serverBuild,
      copyPublicDir: false,
      rolldownOptions: { output: { entryFileNames: "[name].mjs" } },
    },
  });
  const renderer = await import(pathToFileURL(resolve(serverBuild, "entry-server.mjs")).href);
  const template = await readFile("dist/index.html", "utf8");

  for (const [path, page] of Object.entries(renderer.pages)) {
    const html = renderer.renderDocument(template, path, initialData);
    await writeFile(resolve("dist", page.file), html);
  }
} finally {
  await rm(serverBuild, { recursive: true });
}
