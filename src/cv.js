const ejs = require("ejs");
const puppeteer = require("puppeteer");
const { loadProfile, loadTemplate, loadCoverLetterTemplate } = require("./config");

async function generateCvPdf({ cvSummary, cvData }) {
  const profile = loadProfile();
  const template = loadTemplate();
  const html = ejs.render(template, { profile, cvSummary, cvData });

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
  const buffer = await page.pdf({ format: "A4", printBackground: true });
  await browser.close();
  return buffer;
}

async function generateCoverLetterPdf({ coverLetter }) {
  const profile = loadProfile();
  const template = loadCoverLetterTemplate();
  const html = ejs.render(template, { profile, coverLetter });

  const browser = await puppeteer.launch({
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
  const buffer = await page.pdf({ format: "A4", printBackground: true });
  await browser.close();
  return buffer;
}

module.exports = {
  generateCvPdf,
  generateCoverLetterPdf,
};
