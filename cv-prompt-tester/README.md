# CV Prompt Tester

A complete tool to test and iterate on CV generation prompts using OpenRouter AI. When you enter a job description, it generates both a **tailored CV summary** and a **PDF resume**.

## What It Does

- Takes job descriptions as input
- Generates tailored CV summaries using your prompt and OpenRouter AI
- **Automatically generates PDF resumes** using your profile data
- Saves PDFs to the `output/` directory
- Supports mock mode for development (no API calls)

## Quick Start

### 1. Setup

```bash
cd cv-prompt-tester
```

### 2. Configure API (if using real API)

Copy the template and add your OpenRouter API key:

```bash
cp config.template.json config.json
# Edit config.json and add your API key
```

For mock mode (no API key needed), skip this step.

### 3. Run Interactive Mode

```bash
npm start
```

Then enter job descriptions and see generated CV summaries and PDFs in real-time:

```text
📋 CV Prompt Tester

Enter job description (or 'exit' to quit):
> Senior Node.js Engineer at fintech startup...

⏳ Generating CV summary...
⏳ Generating PDF...

✅ Resume #1:

---
Experienced full-stack engineer with 7+ years building scalable financial systems...
---

📁 PDF saved to: /path/to/output/cv-2026-05-28T14-30-45-123Z.pdf
```

### 4. Or Run Test Suite

Test with pre-defined job descriptions:

```bash
npm test
```

## Project Structure

```text
cv-prompt-tester/
├── package.json          # Project dependencies
├── config.json           # Your API key and settings (create from template)
├── config.template.json  # Template for config
├── profile.json          # Your candidate profile data
├── prompt.txt            # CV generation prompt (EDIT THIS TO TEST)
├── index.js              # Interactive CLI
├── test.js               # Batch test mode
├── templates/
│   └── cv.ejs            # PDF template
└── lib/
    ├── config.js         # Config loading utilities
    ├── openrouter.js     # OpenRouter API client
    └── pdf.js            # PDF generation
```

## Workflow for Updating Prompts

1. **Edit `prompt.txt`** with your new prompt instructions
2. **Run `npm start`** and enter job descriptions
3. **Check the output** - does it match what you want?
4. **Check the PDF** - is it generated correctly?
5. **Refine the prompt** and repeat
6. **Use `npm test`** for batch testing when satisfied

## Configuration

### config.json

```json
{
  "openrouterApiKey": "sk-or-v1-...",
  "model": "openai/gpt-4o-mini",
  "mock": false
}
```

#### Options

- `openrouterApiKey`: Your OpenRouter API key
- `model`: AI model to use (see [OpenRouter models](https://openrouter.ai/docs#models))
- `mock`: `true` for development (returns profile summary), `false` for real API

### profile.json

Your candidate information. Update to match your actual profile:

- `name`, `email`, `phone`, `location`
- `summary`: Professional summary (used in mock mode)
- `skills`: List of technical/professional skills
- `experience`: Work history with highlights
- `education`: Degrees and certifications

### prompt.txt

The system prompt that tells the AI how to generate CV summaries. Key tips:

- Be specific about what you want highlighted
- Provide clear output format
- Use examples if helpful
- Keep it concise

## Development Tips

### Testing Different Prompts

1. Keep `mock: true` while developing to save API costs
2. Once happy with the prompt, set `mock: false` and run real tests
3. Use `npm test` for consistent testing across multiple job descriptions

### Common Prompt Patterns

#### Output Format

```json
{
  "cvSummary": "string"
}
```

#### Emphasis

```text
Highlight: [specific skills/experience relevant to job]
Avoid: [things not relevant to role]
Tone: [professional/casual/technical]
Length: [number of sentences/words]
```

### Model Selection

Popular options on OpenRouter:

- `openai/gpt-4o-mini` - Fast, good quality, cheaper
- `openai/gpt-4-turbo` - More powerful
- `anthropic/claude-3-haiku` - Fast, good for prompting
- `liquid/lfm-2.5-1.2b-thinking:free` - Free tier

## Troubleshooting

### Issue: "config.json not found"

```bash
cp config.template.json config.json
# Edit and add your API key
```

### Issue: "Missing OpenRouter API key"

- Check you've added your key to config.json
- Verify the key starts with `sk-or-v1-`

### Issue: "Failed to parse AI response as JSON"

- Your prompt might not be generating valid JSON
- Check the raw output in error message
- Adjust prompt instructions

### Issue: Getting repeated/generic summaries

- Edit prompt.txt to be more specific
- Check if `mock: true` (it uses static profile summary)
- Try a different AI model

## Installation

First install dependencies:

```bash
npm install
```

This installs `ejs` for template rendering and `puppeteer` for PDF generation.

## License

MIT
