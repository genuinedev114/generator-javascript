# CV Prompt Test Tool

A minimal CLI app to quickly test and iterate on your CV generation prompt without running the full server.

## Quick Start

```bash
node cli-prompt-test.js
```

## Usage

1. **Start the tool:**
   ```bash
   node cli-prompt-test.js
   ```

2. **Enter job descriptions** when prompted:
   ```
   > Enter job description (or 'exit' to quit):
   > Senior Node.js Engineer at a fintech startup focusing on payment processing...
   ```

3. **See the generated CV summary instantly** and iterate on your prompt

4. **Type `exit` to quit**

## Workflow for Updating Prompts

1. **Make changes** to `prompt_cv.txt`
2. **Run the CLI tool** and test with sample job descriptions
3. **Refine the prompt** based on outputs
4. **Repeat** until satisfied

## Configuration

- **Profile data**: `profile.json` - Your candidate information
- **CV Prompt**: `prompt_cv.txt` - The system prompt (edit this to test changes)
- **API Config**: `config.json` - OpenRouter API key and model

### Enable/Disable Mock Mode

In `config.json`:
- `"mock": true` - Returns static profile summary (no API calls)
- `"mock": false` - Uses actual OpenRouter AI API (costs tokens)

For testing prompt updates, set `"mock": false` to see real AI outputs.

## Example Workflow

```bash
$ node cli-prompt-test.js

🎯 CV Prompt Test Tool
================================

Enter job description (or 'exit' to quit):
> I need a Python developer for a data science role at a healthcare startup

⏳ Generating CV summary...

✅ Generated CV Summary:

---
Experienced software engineer specializing in Python and data science with strong healthcare domain knowledge...
---

Enter job description (or 'exit' to quit):
> Now trying a different job...
```

## Tips

- Test with varied job descriptions (different industries, seniority levels)
- Check the output quality and relevance
- Refine `prompt_cv.txt` to emphasize different aspects of the profile
- Use consistent formatting in your prompt instructions

## API Costs

Each test with real AI enabled uses OpenRouter tokens. Use mock mode for many iterations, then switch to real API for final testing.
