const express = require("express");
const state = require("../state");
const { escapeHtml } = require("../utils");

function createStatusRouter() {
  const router = express.Router();

  router.get("/api/ingest", (_req, res) => {
    const payload = state.getPayload();
    if (!payload) {
      res.json({ ok: false, message: "No payload received yet." });
      return;
    }

    res.json({ ok: true, payload });
  });

  router.get("/api/result", (_req, res) => {
    const result = state.getResult();
    if (!result) {
      res.json({ ok: false, message: "No result generated yet." });
      return;
    }

    res.json({ ok: true, result });
  });

  router.get("/", (_req, res) => {
    const payload = state.getPayload();
    const result = state.getResult();
    const pdfFile = state.getPdfFile();

    const payloadText = payload
      ? JSON.stringify(payload, null, 2)
      : "No payload received yet.";

    const resultText = result
      ? JSON.stringify(result, null, 2)
      : "No result generated yet.";

    res.type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>AutoBid Extension Payload</title>
    <style>
      body { font-family: Arial, Helvetica, sans-serif; margin: 24px; }
      h1 { font-size: 20px; margin: 0 0 12px; }
      pre { background: #f5f5f5; padding: 12px; border-radius: 8px; }
    </style>
  </head>
  <body>
    <h1>Latest payload</h1>
    <pre>${escapeHtml(payloadText)}</pre>
    <h1>Latest result</h1>
    <pre>${escapeHtml(resultText)}</pre>
    <p><a href="/api/cv/latest.pdf">Open latest CV PDF</a></p>
    <p>Latest saved file: ${escapeHtml(pdfFile || "(none)")}</p>
  </body>
</html>`);
  });

  return router;
}

module.exports = {
  createStatusRouter,
};
