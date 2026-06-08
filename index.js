const express = require("express");
const cors = require("cors");
const { createIngestRouter } = require("./src/routes/ingest");
const { createCvRouter } = require("./src/routes/cv");
const { createStatusRouter } = require("./src/routes/status");

const app = express();
const port = 3030;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.use(createIngestRouter({ port }));
app.use(createCvRouter());
app.use(createStatusRouter());

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
