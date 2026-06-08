const fs = require("fs");
const path = require("path");

const baseDir = path.join(__dirname, "..");

const paths = {
  baseDir,
  configPath: path.join(baseDir, "config.json"),
  profilePath: path.join(baseDir, "profile.json"),
  cvPromptPath: path.join(baseDir, "prompt_cv.txt"),
  answersPromptPath: path.join(baseDir, "prompt_answers.txt"),
  unifiedPromptPath: path.join(baseDir, "prompt_unified.txt"),
  templatePath: path.join(baseDir, "templates", "cv.ejs"),
  coverLetterTemplatePath: path.join(baseDir, "templates", "cover-letter.ejs"),
  outputDir: path.join(baseDir, "output"),
};

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function loadConfig() {
  return readJson(paths.configPath);
}

function loadProfile() {
  return readJson(paths.profilePath);
}

function loadCvPrompt() {
  return readText(paths.cvPromptPath);
}

function loadAnswersPrompt() {
  return readText(paths.answersPromptPath);
}

function loadUnifiedPrompt() {
  return readText(paths.unifiedPromptPath);
}

function loadTemplate() {
  return readText(paths.templatePath);
}

function loadCoverLetterTemplate() {
  return readText(paths.coverLetterTemplatePath);
}

module.exports = {
  paths,
  readJson,
  readText,
  loadConfig,
  loadProfile,
  loadCvPrompt,
  loadAnswersPrompt,
  loadUnifiedPrompt,
  loadTemplate,
  loadCoverLetterTemplate,
};
