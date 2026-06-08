#!/usr/bin/env node

import { generateCvSummary } from "./lib/openrouter.js";
import { generateCvPdf, savePdf } from "./lib/pdf.js";

const testJobDescriptions = [
  "Senior Backend Engineer at fintech startup. Need someone with Node.js, TypeScript, and AWS experience. Should have led teams.",
  "React Frontend Developer for health-tech company. 3+ years React, TypeScript, responsive design. Nice to have: Redux, testing.",
  "Full Stack Engineer for e-commerce platform. Python/Django backend preferred, React frontend. PostgreSQL and Docker experience required.",
];

async function runTests() {
  console.log("\n🧪 Running Batch Test Suite\n");
  console.log(`Testing ${testJobDescriptions.length} job descriptions...\n`);

  for (let i = 0; i < testJobDescriptions.length; i++) {
    const jobDesc = testJobDescriptions[i];
    console.log(`\n📌 Test #${i + 1}:`);
    console.log(`Job: ${jobDesc.substring(0, 60)}...\n`);

    try {
      const result = await generateCvSummary(jobDesc);

      if (result.success) {
        console.log("✅ Tailored Resume (JSON):");
        console.log(JSON.stringify(result.cvData, null, 2));

        console.log("\n⏳ Generating PDF...");
        const pdfBuffer = await generateCvPdf(result.cvData);
        const saved = savePdf(pdfBuffer);
        console.log(`📁 PDF saved: ${saved.fileName}`);
      } else {
        console.log("❌ Error:", result.error);
      }
    } catch (error) {
      console.error("❌ Exception:", error.message);
    }

    console.log("---\n");
  }

  console.log("\n✨ All tests complete!\n");
}

runTests().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
