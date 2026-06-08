const express = require("express");
const { generateCvAndAnswers } = require("../openrouter");
const { generateCvPdf, generateCoverLetterPdf } = require("../cv");
const { savePdf } = require("../storage");
const state = require("../state");

function createIngestRouter({ port }) {
  const router = express.Router();

  router.post("/api/ingest", async (req, res) => {
    const payload = {
      receivedAt: new Date().toISOString(),
      ...req.body,
    };

    state.setPayload(payload);

    try {
      const jobDescription = payload.jobDescription || "";
      const formFields = payload.formFields || [];

      console.log("Generating CV and answers...");
      const result = await generateCvAndAnswers({
        jobDescription,
        formFields,
      });

      console.log("Has coverLetter:", !!result.coverLetter);
      console.log("CoverLetter data:", result.coverLetter);

      const [cvPdfBuffer, coverLetterPdfBuffer] = await Promise.all([
        generateCvPdf({
          cvSummary: result.cvSummary || "",
          cvData: result,
        }),
        generateCoverLetterPdf({
          coverLetter: result.coverLetter || {},
        }),
      ]);

      console.log("Generated CV PDF, size:", cvPdfBuffer.length);
      console.log("Generated Cover Letter PDF, size:", coverLetterPdfBuffer.length);

      const cvSaved = savePdf(cvPdfBuffer, "cv");
      const clSaved = savePdf(coverLetterPdfBuffer, "cover-letter");

      console.log("Saved CV:", cvSaved.fileName);
      console.log("Saved Cover Letter:", clSaved.fileName);

      state.setPdf({
        filePath: cvSaved.filePath,
        fileName: cvSaved.fileName,
        coverLetterPath: clSaved.filePath,
        coverLetterName: clSaved.fileName,
      });

      const response = {
        receivedAt: payload.receivedAt,
        updatedAt: cvSaved.createdAt.toISOString(),
        pdfCreatedAt: cvSaved.createdAt.toISOString(),
        aiResult: {
          cvSummary: result.cvSummary || "",
          coverLetter: result.coverLetter || {},
          answers: result.answers || [],
          cvRaw: result.raw || "",
        },
        pdfUrl: `http://localhost:${port}/api/cv/${encodeURIComponent(cvSaved.fileName)}`,
        pdfUrls: {
          resume: `http://localhost:${port}/api/cv/${encodeURIComponent(cvSaved.fileName)}`,
          coverLetter: `http://localhost:${port}/api/cv/${encodeURIComponent(clSaved.fileName)}`,
        },
      };

      state.setResult(response);
      res.json({ ok: true, ...response });
    } catch (error) {
      console.error(
        "/api/ingest failed:",
        error && error.stack ? error.stack : error,
      );
      res.status(500).json({
        ok: false,
        error: error.message || "Failed to generate CV",
      });
    }
  });

  return router;
}

module.exports = {
  createIngestRouter,
};
