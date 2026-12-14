import serverless from "serverless-http";
import express from "express";
import { createApp } from "../../server/createApp";

const app = createApp();

// Normalize Netlify Function rewritten paths so /api/* routes always match
const wrapper = express();
wrapper.use((req, _res, next) => {
  if (req.url.startsWith("/.netlify/functions/api")) {
    const stripped = req.url.replace(/^\/\.netlify\/functions\/api/, "");
    req.url = stripped.startsWith("/api") ? stripped : `/api${stripped.startsWith("/") ? "" : "/"}${stripped}`;
  } else if (!req.url.startsWith("/api")) {
    req.url = `/api${req.url.startsWith("/") ? "" : "/"}${req.url}`;
  }
  next();
});
wrapper.use(app);

export const handler = serverless(wrapper);
