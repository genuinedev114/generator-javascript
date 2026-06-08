import { loadConfig, loadProfile, loadPrompt } from "./config.js";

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
    Frontend: [
      "React",
      "Vue",
      "Angular",
      "TypeScript",
      "JavaScript",
      "CSS",
      "HTML",
      "Next.js",
      "Svelte",
      "Tailwind",
    ],
    Backend: [
      "Node.js",
      "Python",
      "Java",
      "Go",
      "Rust",
      "C#",
      "PHP",
      "Django",
      "Flask",
      "Express",
    ],
    "Cloud & Infrastructure": [
      "AWS",
      "Google Cloud",
      "Azure",
      "Docker",
      "Kubernetes",
      "Terraform",
      "CloudFormation",
    ],
    Databases: [
      "PostgreSQL",
      "MySQL",
      "MongoDB",
      "Redis",
      "DynamoDB",
      "Elasticsearch",
    ],
    "DevOps & CI/CD": [
      "Docker",
      "Kubernetes",
      "Jenkins",
      "GitHub Actions",
      "GitLab CI",
      "CircleCI",
      "DevOps",
    ],
    "APIs & Integration": [
      "REST",
      "GraphQL",
      "gRPC",
      "Microservices",
      "API Integration",
    ],
    Other: [],
  };

  const categorized = Object.fromEntries(
    Object.keys(skillCategories).map((cat) => [cat, []]),
  );

  skills.forEach((skill) => {
    let placed = false;
    for (const [category, keywords] of Object.entries(skillCategories)) {
      if (
        keywords.some((kw) => skill.toLowerCase().includes(kw.toLowerCase()))
      ) {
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
          currentExperience.accomplishments.push(
            trimmed.replace(/^[-*]\s+/, ""),
          );
        }
      } else if (
        trimmed &&
        !trimmed.startsWith("#") &&
        !trimmed.startsWith("**")
      ) {
        // Save previous and start new
        if (currentExperience) {
          result.experiences.push(currentExperience);
        }
        const parts = trimmed.split("|").map((p) => p.trim());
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
        const skills = trimmed
          .replace(/^[-*]\s+/, "")
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s);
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

  // Find the JSON object boundaries - look for { ... }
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

export async function generateCvSummary(jobDescription) {
  const config = loadConfig();
  const profile = loadProfile();
  const prompt = loadPrompt();

  if (config.mock) {
    return {
      success: true,
      cvData: {
        summary: profile.summary,
        ...(profile.linkedin ? { linkedin: profile.linkedin } : {}),
        ...(profile.github ? { github: profile.github } : {}),
        ...(profile.telegram ? { telegram: profile.telegram } : {}),
        ...(Array.isArray(profile.languages)
          ? { languages: profile.languages }
          : {}),
      },
      raw: "[MOCK MODE] Using profile summary",
    };
  }

  if (
    !config.openrouterApiKey ||
    config.openrouterApiKey === "YOUR_API_KEY_HERE"
  ) {
    return {
      success: false,
      error: "Missing OpenRouter API key in config.json",
    };
  }

  try {
    const userMessage = `Template Resume:\n${JSON.stringify(profile, null, 2)}\n\nJob Description:\n${jobDescription}`;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.openrouterApiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "http://localhost",
          "X-Title": "CV-Prompt-Tester",
        },
        body: JSON.stringify({
          model: config.model,
          messages: [
            { role: "system", content: prompt },
            {
              role: "user",
              content: userMessage,
            },
          ],
          temperature: 0.3,
        }),
      },
    );

    if (!response.ok) {
      const text = await response.text();
      return {
        success: false,
        error: `OpenRouter error ${response.status}: ${text}`,
      };
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content || "";
    const cleaned = stripJsonFences(content);

    try {
      const parsed = JSON.parse(cleaned);

      // Transform experiences format: convert start/end to period if needed
      const transformed = {
        ...parsed,
        experiences: (parsed.experiences || []).map((exp) => ({
          ...exp,
          period: exp.period || `${exp.start}–${exp.end}`,
          accomplishments: exp.accomplishments || exp.highlights || [],
        })),
        // Handle skills: if flat array, group into categories
        skills: transformSkills(parsed.skills),
        ...(profile.linkedin ? { linkedin: profile.linkedin } : {}),
        ...(profile.github ? { github: profile.github } : {}),
        ...(profile.telegram ? { telegram: profile.telegram } : {}),
        ...(Array.isArray(profile.languages)
          ? { languages: profile.languages }
          : {}),
      };

      return {
        success: true,
        cvData: transformed,
        raw: content,
      };
    } catch (parseError) {
      // Fallback: try to parse markdown resume
      try {
        const markdownParsed = parseMarkdownResume(content);

        // If we got valid data, transform and return it
        if (markdownParsed.summary || markdownParsed.experiences.length > 0) {
          const transformed = {
            ...markdownParsed,
            skills: transformSkills(markdownParsed.skills),
            ...(profile.linkedin ? { linkedin: profile.linkedin } : {}),
            ...(profile.github ? { github: profile.github } : {}),
            ...(profile.telegram ? { telegram: profile.telegram } : {}),
            ...(Array.isArray(profile.languages)
              ? { languages: profile.languages }
              : {}),
          };

          return {
            success: true,
            cvData: transformed,
            raw: content,
          };
        }
      } catch (mdError) {
        // Continue to error handling
      }

      return {
        success: false,
        error: "Failed to parse AI response as JSON",
        raw: content,
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
    };
  }
}
