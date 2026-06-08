import ejs from "ejs";
import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { loadProfile, loadTemplate } from "./config.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const baseDir = path.join(__dirname, "..");
const outputDir = path.join(baseDir, "output");

function ensureOutputDir() {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
}

export async function generateCvPdf(cvData) {
  const profile = loadProfile();
  const template = loadTemplate();

  const html = ejs.render(template, { profile, cvData, cvSummary: cvData?.summary });

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const buffer = await page.pdf({ format: "A4", printBackground: true });
    return buffer;
  } finally {
    await browser.close();
  }
}

export function savePdf(buffer, fileName = null) {
  ensureOutputDir();

  if (!fileName) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    fileName = `cv-${timestamp}.pdf`;
  }

  const filePath = path.join(outputDir, fileName);
  fs.writeFileSync(filePath, buffer);

  return {
    fileName,
    filePath,
    outputDir,
  };
}
