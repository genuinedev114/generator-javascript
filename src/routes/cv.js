const express = require("express");
const path = require("path");
const fs = require("fs");
const { paths } = require("../config");
const state = require("../state");

function createCvRouter() {
  const router = express.Router();

  router.get("/api/cv/latest.pdf", (_req, res) => {
    const pdfPath = state.getPdfPath();
    if (!pdfPath) {
      res.status(404).send("No CV generated yet.");
      return;
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "inline; filename=autobid-cv.pdf");
    res.sendFile(pdfPath);
  });

  router.get("/api/cv/:file", (req, res) => {
    const fileName = req.params.file;
    const filePath = path.join(paths.outputDir, fileName);
    if (!fileName || !filePath.startsWith(paths.outputDir)) {
      res.status(400).send("Invalid file.");
      return;
    }

    if (!fs.existsSync(filePath)) {
      res.status(404).send("File not found.");
      return;
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename=${fileName}`);
    res.sendFile(filePath);
  });

  return router;
}

module.exports = {
  createCvRouter,
};
