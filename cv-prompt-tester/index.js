#!/usr/bin/env node

import readline from "readline";
import { generateCvSummary } from "./lib/openrouter.js";
import { generateCvPdf, savePdf } from "./lib/pdf.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, resolve);
  });
}

async function main() {
  console.log("\n📋 CV Prompt Tester\n");
  console.log("Enter job descriptions to generate tailored resumes (PDF + Summary).\n");

  let count = 0;
  const initialPrompt = "Enter job description (or 'exit' to quit):\n> ";
  const nextPrompt = "Enter next job description (or 'exit' to quit):\n> ";

  while (true) {
    const promptText = count === 0 ? initialPrompt : nextPrompt;
    const jobDescription = await prompt(promptText);

    if (jobDescription.toLowerCase() === "exit") {
      console.log("\n👋 Goodbye!\n");
      break;
    }

    if (!jobDescription.trim()) {
      console.log("⚠️  Job description cannot be empty\n");
      continue;
    }

    console.log("\n⏳ Generating CV summary...");
    console.log("⏳ Generating PDF...\n");

    try {
      const result = await generateCvSummary(jobDescription);

      if (!result.success) {
        console.log("❌ Error generating resume:");
        console.log(result.error);
        if (result.raw) {
          console.log("\nRaw response:");
          console.log(result.raw);
        }
        console.log();
        continue;
      }

      const pdfBuffer = await generateCvPdf(result.cvData);
      const saved = savePdf(pdfBuffer);

      count++;
      console.log(`✅ Resume #${count} Generated!\n`);
      console.log("📄 Tailored Resume (JSON):");
      console.log("---");
      console.log(JSON.stringify(result.cvData, null, 2));
      console.log("---\n");
      console.log(`📁 PDF saved to: ${saved.filePath}\n`);
    } catch (error) {
      console.error("❌ Unexpected error:", error.message);
    }
  }

  rl.close();
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
