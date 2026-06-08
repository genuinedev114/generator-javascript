const fs = require("fs");
const path = require("path");
const { execFile } = require("child_process");
const { paths } = require("./config");

function ensureOutputDir() {
  if (!fs.existsSync(paths.outputDir)) {
    fs.mkdirSync(paths.outputDir, { recursive: true });
  }
}

function setWindowsCreationTime(filePath, date) {
  return new Promise((resolve, reject) => {
    const iso = date.toISOString();
    const command =
      "Set-ItemProperty" +
      ` -Path '${filePath.replace(/'/g, "''")}'` +
      ` -Name CreationTime -Value '${iso}'`;

    execFile("powershell", ["-NoProfile", "-Command", command], (error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
}

function savePdf(buffer, type = "cv") {
  ensureOutputDir();
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const prefix = type === "cover-letter" ? "cover-letter" : "cv";
  const fileName = `${prefix}-${timestamp}.pdf`;
  const filePath = path.join(paths.outputDir, fileName);
  fs.writeFileSync(filePath, buffer);

  const daysAgo = 15 + Math.floor(Math.random() * 16);
  const hours = Math.floor(Math.random() * 24);
  const minutes = Math.floor(Math.random() * 60);
  const seconds = Math.floor(Math.random() * 60);
  const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  createdAt.setHours(hours, minutes, seconds, 0);
  fs.utimesSync(filePath, createdAt, createdAt);

  if (process.platform === "win32") {
    setWindowsCreationTime(filePath, createdAt).catch(() => {
      // Non-fatal if PowerShell is unavailable.
    });
  }

  return { fileName, filePath, createdAt };
}

module.exports = {
  savePdf,
  setWindowsCreationTime,
};
