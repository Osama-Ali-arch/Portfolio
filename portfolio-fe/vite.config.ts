import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { getPagePath } from "./src/site";

const prerenderDevelopment: Plugin = {
  name: "portfolio-prerender-development",
  configurePreviewServer(server) {
    server.middlewares.use((request, _response, next) => {
      const [pathname, query] = request.url?.split("?") ?? [];
      const page = pathname && getPagePath(pathname);
      if (page && page !== "/" && !pathname.endsWith(".html")) {
        request.url = page + ".html" + (query ? "?" + query : "");
      }
      next();
    });
  },
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const pathname = request.url?.split("?")[0];
      const page = pathname && getPagePath(pathname);
      if (!page || request.method !== "GET" || !request.headers.accept?.includes("text/html")) return next();

      try {
        const source = await readFile(resolve(server.config.root, "index.html"), "utf8");
        const template = await server.transformIndexHtml(page, source);
        const renderer = await server.ssrLoadModule("/src/entry-server.tsx");
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.end(renderer.renderDocument(template, page));
      } catch (error) {
        if (error instanceof Error) server.ssrFixStacktrace(error);
        next(error);
      }
    });
  },
};

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] }), prerenderDevelopment],
  server: { port: 5173 },
});
