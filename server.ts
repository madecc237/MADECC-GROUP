import path from "path";
import express from "express";
import { createApp } from "./server/createApp";

async function startServer() {
  const app = createApp();
  const PORT = Number(process.env.PORT) || 3000;

  // Dynamic Vite import ONLY in non-production so production cPanel/VPS/Docker never requires vite package
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SECURE BOOT] KRR Group Command Central running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("[FATAL] Failed to start KRR Group server:", err);
  process.exit(1);
});
