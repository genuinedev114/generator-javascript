const {
  loadConfig,
  loadProfile,
  loadCvPrompt,
  loadAnswersPrompt,
  loadUnifiedPrompt,
} = require("./config");

function transformSkills(skills) {
  if (!Array.isArray(skills) || skills.length === 0) {
    return [];
  }

  // If already categorized with category/items structure, return as is
  if (skills[0]?.category && skills[0]?.items) {
    return skills;
  }

  // If flat array of strings, group into categories based on skill type
  const skillCategories = {
    "Frontend": ["React", "Vue", "Angular", "TypeScript", "JavaScript", "CSS", "HTML", "Next.js", "Svelte", "Tailwind"],
    "Backend": ["Node.js", "Python", "Java", "Go", "Rust", "C#", "PHP", "Django", "Flask", "Express"],
    "Cloud & Infrastructure": ["AWS", "Google Cloud", "Azure", "Docker", "Kubernetes", "Terraform", "CloudFormation"],
    "Databases": ["PostgreSQL", "MySQL", "MongoDB", "Redis", "DynamoDB", "Elasticsearch"],
    "DevOps & CI/CD": ["Docker", "Kubernetes", "Jenkins", "GitHub Actions", "GitLab CI", "CircleCI", "DevOps"],
    "APIs & Integration": ["REST", "GraphQL", "gRPC", "Microservices", "API Integration"],
    "Other": [],
  };

  const categorized = Object.fromEntries(Object.keys(skillCategories).map(cat => [cat, []]));

  skills.forEach(skill => {
    let placed = false;
    for (const [category, keywords] of Object.entries(skillCategories)) {
      if (keywords.some(kw => skill.toLowerCase().includes(kw.toLowerCase()))) {
        categorized[category].push(skill);
        placed = true;
        break;
      }
    }
    if (!placed) {
      categorized["Other"].push(skill);
    }
  });

  return Object.entries(categorized)
    .filter(([_, items]) => items.length > 0)
    .map(([category, items]) => ({ category, items }));
}

async function callOpenRouter({ systemPrompt, payload }) {
  const config = loadConfig();
  const profile = loadProfile();

  if (!config.openrouterApiKey || config.openrouterApiKey === "REPLACE_ME") {
    return {
      data: null,
      raw: "Missing OpenRouter API key in server/config.json",
    };
  }

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.openrouterApiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": config.referer || "",
        "X-Title": config.title || "AutoBid",
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: JSON.stringify({
              ...payload,
              profile,
            }),
          },
        ],
        temperature: 0.3,
      }),
    },
  );

  if (!response.ok) {
    const text = await response.text();
    return {
      data: null,
      raw: `OpenRouter error ${response.status}: ${text}`,
    };
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content || "";
  const cleaned = stripJsonFences(content);

  console.log("Raw API content length:", content.length);
  console.log("Cleaned JSON length:", cleaned.length);
  console.log("First 200 chars of cleaned:", cleaned.substring(0, 200));

  try {
    const parsed = JSON.parse(cleaned);
    console.log("✓ JSON parsed successfully");
    return parsed;
  } catch (e) {
    console.log("✗ JSON parse failed:", e.message);
    return {
      data: null,
      raw: content,
    };
  }
}

function parseMarkdownResume(markdown) {
  const lines = markdown.split("\n");
  const result = {
    title: "",
    summary: "",
    experiences: [],
    skills: [],
  };

  let currentSection = null;
  let currentExperience = null;

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) continue;

    // Detect sections
    if (trimmed.toLowerCase().includes("summary")) {
      currentSection = "summary";
      continue;
    }
    if (trimmed.toLowerCase().includes("experience")) {
      currentSection = "experience";
      continue;
    }
    if (trimmed.toLowerCase().includes("skills")) {
      currentSection = "skills";
      continue;
    }

    // Parse based on section
    if (currentSection === "summary" && !trimmed.startsWith("#")) {
      result.summary += (result.summary ? " " : "") + trimmed;
    } else if (currentSection === "experience") {
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        if (currentExperience) {
          currentExperience.accomplishments.push(trimmed.replace(/^[-*]\s+/, ""));
        }
      } else if (trimmed && !trimmed.startsWith("#") && !trimmed.startsWith("**")) {
        // Save previous and start new
        if (currentExperience) {
          result.experiences.push(currentExperience);
        }
        const parts = trimmed.split("|").map(p => p.trim());
        currentExperience = {
          role: parts[0]?.replace(/^\*+|\*+$/g, "") || "",
          company: parts[1]?.replace(/^\*+|\*+$/g, "") || "",
          start: parts[2]?.split("-")[0]?.trim() || "2020",
          end: parts[2]?.split("-")[1]?.trim() || "Present",
          accomplishments: [],
        };
      }
    } else if (currentSection === "skills") {
      if (!trimmed.startsWith("#")) {
        const skills = trimmed.replace(/^[-*]\s+/, "").split(",").map(s => s.trim()).filter(s => s);
        result.skills.push(...skills);
      }
    }
  }

  if (currentExperience) {
    result.experiences.push(currentExperience);
  }

  return result;
}

function stripJsonFences(text) {
  if (!text) return text;
  let s = text.trim();

  // Try to extract from markdown code fences first
  const fence = s.match(/```(?:json|JSON)?\s*([\s\S]*?)\s*```/);
  if (fence) {
    s = fence[1].trim();
  }

  // Find the JSON object boundaries - look for { ... } with proper brace matching
  let first = -1;
  let last = -1;
  let braceCount = 0;
  let foundStart = false;

  for (let i = 0; i < s.length; i++) {
    if (s[i] === "{") {
      if (!foundStart) {
        first = i;
        foundStart = true;
      }
      braceCount++;
    } else if (s[i] === "}" && foundStart) {
      braceCount--;
      if (braceCount === 0) {
        last = i;
        break;
      }
    }
  }

  if (first !== -1 && last > first) {
    return s.slice(first, last + 1).trim();
  }

  // Fallback: try to find array
  const arrayFirst = s.indexOf("[");
  const arrayLast = s.lastIndexOf("]");
  if (arrayFirst !== -1 && arrayLast > arrayFirst) {
    return s.slice(arrayFirst, arrayLast + 1).trim();
  }

  return s;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function mockAnswerFor(field) {
  const type = (field.type || "").toLowerCase();
  const tag = (field.tag || "").toLowerCase();
  const hasOptions = Array.isArray(field.options) && field.options.length > 0;
  const isSelectLike = tag === "select" || type === "select";

  if (hasOptions) {
    const choice = pickRandom(field.options);
    return choice && choice.value != null ? choice.value : choice?.label || "";
  }

  if (isSelectLike) {
    return "";
  }

  if (type === "checkbox" || type === "radio") {
    return pickRandom(["yes", "no"]);
  }

  if (type === "email") return "mock.user@example.com";
  if (type === "tel") return "+1 555-555-0100";
  if (type === "url") return "https://example.com";
  if (type === "number") return String(Math.floor(Math.random() * 10) + 1);
  if (type === "date") return "2026-01-01";

  if (tag === "textarea") {
    return "This is a mock answer generated without AI.";
  }

  return `mock-${Math.random().toString(36).slice(2, 8)}`;
}

function mockFormAnswers(formFields) {
  return (formFields || [])
    .filter((f) => f && f.id && (f.type || "").toLowerCase() !== "file")
    .map((f) => ({ fieldId: f.id, answer: mockAnswerFor(f) }));
}

async function generateCvSummary({ jobDescription }) {
  const profile = loadProfile();
  const config = loadConfig();

  if (config.mock) {
    return {
      summary: profile.summary,
      experiences: profile.experience.map(exp => ({
        company: exp.company,
        role: exp.role,
        period: `${exp.start}–${exp.end}`,
        location: profile.location,
        accomplishments: exp.highlights || [],
      })),
      skills: profile.skills.map((skill, idx) => ({
        category: idx === 0 ? "Core Skills" : "Additional Skills",
        items: [skill],
      })),
      raw: "mock: AI disabled",
    };
  }

  const prompt = loadCvPrompt();
  const response = await callOpenRouter({
    systemPrompt: prompt,
    payload: { jobDescription },
  });

  if (response?.summary) {
    // Transform experiences format: convert start/end to period
    const transformed = {
      ...response,
      experiences: (response.experiences || []).map(exp => ({
        ...exp,
        period: exp.period || `${exp.start}–${exp.end}`,
        accomplishments: exp.accomplishments || exp.highlights || [],
      })),
    };
    return transformed;
  }

  // Fallback: try to parse markdown response
  try {
    const parsed = parseMarkdownResume(response?.raw || "");
    if (parsed.summary || parsed.experiences.length > 0 || parsed.skills.length > 0) {
      const transformed = {
        ...parsed,
        experiences: (parsed.experiences || []).map(exp => ({
          ...exp,
          period: exp.period || `${exp.start}–${exp.end}`,
          accomplishments: exp.accomplishments || [],
        })),
      };
      return transformed;
    }
  } catch (e) {
    // Continue to default fallback
  }

  return {
    summary: profile.summary,
    raw: response?.raw || "",
  };
}

async function generateFormAnswers({ jobDescription, formFields }) {
  const config = loadConfig();

  if (config.mock) {
    return {
      answers: mockFormAnswers(formFields),
      raw: "mock: AI disabled",
    };
  }

  const prompt = loadAnswersPrompt();
  const response = await callOpenRouter({
    systemPrompt: prompt,
    payload: { jobDescription, formFields },
  });

  if (response?.answers) {
    return { answers: response.answers };
  }

  return { answers: [], raw: response?.raw || "" };
}

async function generateCvAndAnswers({ jobDescription, formFields }) {
  const profile = loadProfile();
  const config = loadConfig();

  if (config.mock) {
    return {
      cvSummary: profile.summary,
      summary: profile.summary,
      experiences: profile.experience.map(exp => ({
        company: exp.company,
        role: exp.role,
        period: `${exp.start}–${exp.end}`,
        location: profile.location,
        accomplishments: exp.highlights || [],
      })),
      skills: profile.skills.map((skill, idx) => ({
        category: idx === 0 ? "Core Skills" : "Additional Skills",
        items: [skill],
      })),
      coverLetter: {
        companyName: "Company Name",
        hiringManager: "Hiring Manager",
        greeting: "Dear Hiring Manager,",
        body: [
          "I am writing to express my strong interest in this position.",
          "With my extensive experience and skills, I am confident I can contribute significantly to your team.",
          "I am excited about the opportunity to bring my expertise to your organization.",
        ],
        closing: "Sincerely,",
      },
      answers: mockFormAnswers(formFields),
      raw: "mock: AI disabled",
    };
  }

  const prompt = loadUnifiedPrompt();
  const response = await callOpenRouter({
    systemPrompt: prompt,
    payload: { jobDescription, formFields },
  });

  console.log("API Response keys:", Object.keys(response || {}));
  console.log("Has resume:", !!response?.resume);
  console.log("Has coverLetter:", !!response?.coverLetter);
  console.log("Has answers:", !!response?.answers);
  console.log("Raw response length:", response?.raw?.length || 0);

  if (response?.resume && response?.coverLetter && response?.answers) {
    console.log("✓ Using full parsed response with resume + coverLetter + answers");
    const transformed = {
      ...response.resume,
      cvSummary: response.resume.summary,
      experiences: (response.resume.experiences || []).map(exp => ({
        ...exp,
        period: exp.period || `${exp.start}–${exp.end}`,
        accomplishments: exp.accomplishments || exp.highlights || [],
      })),
      coverLetter: response.coverLetter,
      answers: response.answers,
      raw: response?.raw || "",
    };
    return transformed;
  }

  console.log("✗ Failed to parse full response, using fallback");
  return {
    summary: profile.summary,
    coverLetter: {
      companyName: "Company Name",
      hiringManager: "Hiring Manager",
      greeting: "Dear Hiring Manager,",
      body: ["Unable to generate cover letter"],
      closing: "Sincerely,",
    },
    answers: [],
    raw: response?.raw || "",
  };
}

module.exports = {
  callOpenRouter,
  generateCvSummary,
  generateFormAnswers,
  generateCvAndAnswers,
};
