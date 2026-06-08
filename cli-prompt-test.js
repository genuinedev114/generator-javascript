#!/usr/bin/env node

const readline = require("readline");
const { generateCvSummary } = require("./src/openrouter");
const { loadConfig } = require("./src/config");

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
  console.log("\n🎯 CV Prompt Test Tool");
  console.log("================================\n");

  const config = loadConfig();
  if (!config.openrouterApiKey || config.openrouterApiKey === "REPLACE_ME") {
    console.error(
      "❌ Error: OpenRouter API key not set in config.json\n"
    );
    rl.close();
    process.exit(1);
  }

  while (true) {
    console.log(
      "\nEnter job description (or 'exit' to quit):"
    );
    const jobDescription = await prompt("> ");

    if (jobDescription.toLowerCase() === "exit") {
      console.log("\n👋 Goodbye!\n");
      break;
    }

    if (!jobDescription.trim()) {
      console.log("⚠️  Job description cannot be empty\n");
      continue;
    }

    console.log("\n⏳ Generating CV summary...\n");

    try {
      const result = await generateCvSummary({ jobDescription });

      if (result.cvSummary) {
        console.log("✅ Generated CV Summary:\n");
        console.log("---");
        console.log(result.cvSummary);
        console.log("---\n");
      } else {
        console.log("❌ Error generating summary:");
        console.log(result.raw || "Unknown error\n");
      }
    } catch (error) {
      console.error("❌ Error:", error.message);
    }
  }

  rl.close();
}

main();
