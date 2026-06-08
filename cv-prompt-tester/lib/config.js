import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const baseDir = path.join(__dirname, "..");

export function loadConfig() {
  const configPath = path.join(baseDir, "config.json");
  if (!fs.existsSync(configPath)) {
    throw new Error(
      `config.json not found. Copy config.template.json to config.json and add your API key.`
    );
  }
  return JSON.parse(fs.readFileSync(configPath, "utf8"));
}

export function loadProfile() {
  const profilePath = path.join(baseDir, "profile.json");
  return JSON.parse(fs.readFileSync(profilePath, "utf8"));
}

export function loadPrompt() {
  const promptPath = path.join(baseDir, "prompt.txt");
  return fs.readFileSync(promptPath, "utf8");
}

export function loadTemplate() {
  const templatePath = path.join(baseDir, "templates", "cv.ejs");
  return fs.readFileSync(templatePath, "utf8");
}
