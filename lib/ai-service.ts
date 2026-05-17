import type { AIInsights, ArchitectureRelation, DirectoryTreeNode, FileConnection } from "./types";

interface RepoContext {
  repoUrl: string;
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  files: string[];
  rootContents: string[];
  readmeContent: string | null;
  packageFiles: Record<string, string>;
}

type RawAIInsights = Partial<{
  techStack: unknown;
  keyFiles: unknown;
  onboardingSummary: unknown;
  glossary: unknown;
  architectureDiagram: unknown;
  directoryTree: unknown;
  fileConnections: unknown;
  summary: unknown;
  relations: unknown;
}>;

function truncate(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength)}\n...[truncated]`;
}

function getFileName(path: string): string {
  return path.split("/").pop() || path;
}

function findImportantFiles(files: string[]): string[] {
  const priority = [
    "README.md",
    "package.json",
    "requirements.txt",
    "setup.py",
    "pyproject.toml",
    "Cargo.toml",
    "go.mod",
    "pom.xml",
    "build.gradle",
    "composer.json",
    "Gemfile",
    "next.config.ts",
    "next.config.js",
    "tsconfig.json",
    "vite.config.ts",
    "webpack.config.js",
    "src/main.ts",
    "src/main.js",
    "src/index.ts",
    "src/index.js",
    "app/page.tsx",
    "app/layout.tsx",
    "pages/index.tsx",
    "pages/_app.tsx",
    "main.py",
    "index.py",
    "__init__.py",
    "app.py",
    "server.js",
    "index.html",
  ];

  const selected = priority
    .map((candidate) => files.find((file) => file.toLowerCase() === candidate.toLowerCase()))
    .filter((file): file is string => Boolean(file));

  // Add important patterns
  const patterns = [
    /^src\/app\.(ts|js|tsx|jsx)$/i,
    /^src\/server\.(ts|js)$/i,
    /^app\/api\/.*\/route\.(ts|js)$/i,
    /^pages\/api\//i,
    /Dockerfile$/i,
    /docker-compose/i,
    /\.env\.example$/i,
  ];

  const patternMatches = files.filter((file) =>
    !selected.includes(file) && patterns.some((pattern) => pattern.test(file))
  ).slice(0, 3);

  const extras = files
    .filter((file) => !selected.includes(file) && !patternMatches.includes(file))
    .slice(0, 2);

  return [...selected, ...patternMatches, ...extras].slice(0, 7);
}

function getFileDescription(path: string): string {
  const name = getFileName(path);
  if (name.toLowerCase() === "readme.md") {
    return "Introduces the project, setup flow, and core concepts. New developers should read this first to understand the product intent and local development path.";
  }
  if (name === "package.json") {
    return "Defines the Node.js scripts, dependencies, and package metadata. It is important because it shows how the application is installed, run, built, and tested.";
  }
  if (name === "requirements.txt") {
    return "Lists Python dependencies required by the project. It matters because it describes the runtime libraries a developer must install before working locally.";
  }
  if (name === "setup.py" || name === "pyproject.toml") {
    return "Defines Python package metadata, build settings, and dependency configuration. It helps developers understand how the project is packaged and distributed.";
  }
  if (path.includes("config") || name.includes("config")) {
    return "Stores project configuration used by the runtime or build tooling. Changes here often affect how the application starts, compiles, or integrates with external services.";
  }
  return "A notable project file identified from the repository structure. Review it to understand how this part of the codebase contributes to the application flow.";
}

function inferTechStack(context: RepoContext): string[] {
  const files = context.files;
  const packages = Object.values(context.packageFiles).join("\n").toLowerCase();
  const readme = (context.readmeContent || "").toLowerCase();
  const stack = new Set<string>();

  // Primary language
  if (context.language) stack.add(context.language);

  // JavaScript/TypeScript ecosystem
  if (files.some((file) => file.endsWith("package.json"))) stack.add("Node.js");
  if (packages.includes("next") || files.some((f) => f.includes("next.config"))) stack.add("Next.js");
  if (packages.includes("react")) stack.add("React");
  if (packages.includes("vue")) stack.add("Vue.js");
  if (packages.includes("angular")) stack.add("Angular");
  if (packages.includes("svelte")) stack.add("Svelte");
  if (packages.includes("typescript") || files.some((file) => file.endsWith(".ts") || file.endsWith(".tsx"))) stack.add("TypeScript");
  if (packages.includes("express")) stack.add("Express.js");
  if (packages.includes("fastify")) stack.add("Fastify");
  if (packages.includes("nest")) stack.add("NestJS");

  // CSS frameworks
  if (packages.includes("tailwind") || files.some((file) => file.includes("tailwind"))) stack.add("Tailwind CSS");
  if (packages.includes("bootstrap")) stack.add("Bootstrap");
  if (packages.includes("sass") || files.some((f) => f.endsWith(".scss"))) stack.add("Sass");

  // State management & animation
  if (packages.includes("framer-motion")) stack.add("Framer Motion");
  if (packages.includes("zustand")) stack.add("Zustand");
  if (packages.includes("redux")) stack.add("Redux");
  if (packages.includes("mobx")) stack.add("MobX");

  // Python ecosystem
  if (files.some((file) => file.endsWith("requirements.txt") || file.endsWith("setup.py") || file.endsWith("pyproject.toml"))) {
    stack.add("Python");
    if (packages.includes("django") || readme.includes("django")) stack.add("Django");
    if (packages.includes("flask") || readme.includes("flask")) stack.add("Flask");
    if (packages.includes("fastapi") || readme.includes("fastapi")) stack.add("FastAPI");
    if (packages.includes("pytest")) stack.add("pytest");
  }

  // Databases
  if (packages.includes("prisma") || files.some((f) => f.includes("prisma"))) stack.add("Prisma");
  if (packages.includes("mongoose")) stack.add("MongoDB");
  if (packages.includes("pg") || packages.includes("postgres")) stack.add("PostgreSQL");
  if (packages.includes("mysql")) stack.add("MySQL");
  if (packages.includes("redis")) stack.add("Redis");

  // DevOps & CI/CD
  if (files.some((file) => file.includes(".github/workflows"))) stack.add("GitHub Actions");
  if (files.some((file) => file.endsWith("Dockerfile"))) stack.add("Docker");
  if (files.some((file) => file.includes("docker-compose"))) stack.add("Docker Compose");
  if (files.some((file) => file.includes(".gitlab-ci"))) stack.add("GitLab CI");

  // Testing
  if (packages.includes("jest")) stack.add("Jest");
  if (packages.includes("vitest")) stack.add("Vitest");
  if (packages.includes("cypress")) stack.add("Cypress");
  if (packages.includes("playwright")) stack.add("Playwright");

  // Other languages & frameworks
  if (files.some((f) => f.endsWith("Cargo.toml"))) stack.add("Rust");
  if (files.some((f) => f.endsWith("go.mod"))) stack.add("Go");
  if (files.some((f) => f.endsWith("pom.xml"))) stack.add("Maven");
  if (files.some((f) => f.endsWith("build.gradle"))) stack.add("Gradle");

  // Ensure minimum of 3 items
  if (stack.size < 3 && context.language) {
    stack.add(`${context.language} Development`);
    stack.add("Version Control");
    stack.add("Code Repository");
  }

  return Array.from(stack).slice(0, 10);
}

function createFallbackInsights(context: RepoContext): AIInsights {
  const keyFiles = findImportantFiles(context.files).map((path) => ({
    name: getFileName(path),
    path,
    description: getFileDescription(path),
  }));

  while (keyFiles.length < 5) {
    const index = keyFiles.length + 1;
    keyFiles.push({
      name: `project-file-${index}`,
      path: `project-file-${index}`,
      description: "A representative project file placeholder used because fewer than five important files were available from the repository listing. Review the repository tree for the closest matching implementation file.",
    });
  }

  const summary = [
    `${context.name} is ${context.description || "a software project"}${context.language ? ` with ${context.language} as its primary language` : ""}. The repository contains ${context.files.length.toLocaleString()} files and should be understood through its README, dependency manifests, and main source directories.`,
    "The architecture can be inferred from the top-level files, package manifests, and source layout returned by GitHub. Configuration and dependency files define how the project is built, while the main source files describe the runtime behavior and integration points.",
    "A new developer should start by reading the README, installing dependencies from the detected package files, running the documented local command, and then reviewing the key files listed below. After that, they should trace one primary user flow or command path through the source before making changes.",
  ].join("\n\n");

  // Create a simple fallback architecture diagram
  const fallbackDiagram = `graph TD
    A[Entry Point] --> B[Core Module]
    B --> C[Configuration]
    B --> D[Dependencies]
    C --> E[Runtime]
    D --> E`;

  // Create a simple fallback directory tree
  const fallbackTree: DirectoryTreeNode[] = [
    {
      name: "src",
      type: "folder",
      children: [
        { name: "main file", type: "file", description: "Primary entry point" },
      ],
    },
    {
      name: "config",
      type: "folder",
      children: [
        { name: "configuration files", type: "file", description: "Project configuration" },
      ],
    },
  ];

  // Create fallback file connections
  const fallbackConnections: FileConnection[] = [
    {
      from: "entry point",
      to: "core module",
      relationship: "initializes and imports",
    },
  ];

  const fallbackRelations: ArchitectureRelation[] = fallbackConnections.map(({ from, to }) => ({ from, to }));

  return {
    techStack: inferTechStack(context),
    keyFiles: keyFiles.slice(0, 5),
    onboardingSummary: summary,
    glossary: [
      {
        term: context.name,
        definition: `The repository being analyzed. In this onboarding context, it represents the product, service, or library a new developer needs to understand.`,
      },
      {
        term: "README workflow",
        definition: "The project-specific setup and usage path documented in the README. This is the first source of truth for local development expectations.",
      },
      {
        term: "Dependency manifest",
        definition: "A package or requirements file in this repository that declares external libraries and tooling needed to run or build the project.",
      },
      {
        term: "Root contents",
        definition: "The top-level files and directories fetched from GitHub. They reveal the repository's main modules, configuration files, and documentation entry points.",
      },
      {
        term: "Onboarding path",
        definition: "The recommended sequence for a new developer to understand this specific repository: read documentation, install dependencies, run locally, then inspect key implementation files.",
      },
    ],
    architectureDiagram: fallbackDiagram,
    directoryTree: fallbackTree,
    fileConnections: fallbackConnections,
    relations: fallbackRelations,
  };
}

function normalizeAIInsights(parsed: RawAIInsights, context: RepoContext): AIInsights {
  const fallback = createFallbackInsights(context);

  // Normalize tech stack - ensure at least 3 items
  const techStack = Array.isArray(parsed.techStack)
    ? parsed.techStack.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 10)
    : [];

  // Normalize key files - ensure at least 3 items
  const keyFiles = Array.isArray(parsed.keyFiles)
    ? parsed.keyFiles
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item) => {
          const path = typeof item.path === "string" && item.path.trim() ? item.path : "";
          const name = typeof item.name === "string" && item.name.trim() ? item.name : getFileName(path);
          const description =
            typeof item.description === "string" && item.description.trim()
              ? item.description
              : typeof item.purpose === "string" && item.purpose.trim()
              ? item.purpose
              : getFileDescription(path);

          return {
            name: name || getFileName(path),
            path: path || name || "unknown",
            description,
          };
        })
        .filter((file) => file.path !== "unknown")
    : [];

  // Normalize glossary - ensure at least 3 items
  const glossary = Array.isArray(parsed.glossary)
    ? parsed.glossary
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item) => ({
          term: typeof item.term === "string" && item.term.trim() ? item.term : "",
          definition: typeof item.definition === "string" && item.definition.trim() ? item.definition : "",
        }))
        .filter((item) => item.term && item.definition)
    : [];

  // Normalize architecture diagram
  const architectureDiagram =
    typeof parsed.architectureDiagram === "string" && parsed.architectureDiagram.trim().length > 20
      ? parsed.architectureDiagram
      : fallback.architectureDiagram;

  // Normalize directory tree
  const directoryTree = Array.isArray(parsed.directoryTree)
    ? parsed.directoryTree
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item): DirectoryTreeNode | null => {
          const name = typeof item.name === "string" && item.name.trim() ? item.name : "";
          const type = item.type === "file" || item.type === "folder" ? item.type : "file";
          const description = typeof item.description === "string" ? item.description : undefined;
          const children = Array.isArray(item.children) ? item.children as DirectoryTreeNode[] : undefined;

          if (!name) return null;

          return {
            name,
            type,
            ...(description && { description }),
            ...(children && { children }),
          };
        })
        .filter((item): item is DirectoryTreeNode => item !== null)
    : [];

  const rawRelationItems = Array.isArray(parsed.relations) ? parsed.relations : [];

  const relations = rawRelationItems
    .flatMap((item): ArchitectureRelation[] => {
      if (!item) return [];

      if (typeof item === "string") {
        const match = item.match(/^\s*(.+?)\s*(?:->|→|=>|to)\s*(.+?)\s*$/i);
        return match ? [{ from: match[1].trim(), to: match[2].trim() }] : [];
      }

      if (typeof item === "object") {
        const from = typeof item.from === "string" ? item.from.trim() : "";
        const to = typeof item.to === "string" ? item.to.trim() : "";

        if (from && to) {
          return [{ from, to }];
        }
      }

      return [];
    })
    .filter((relation): relation is ArchitectureRelation => Boolean(relation.from && relation.to));

  const rawConnections = Array.isArray(parsed.relations)
    ? parsed.relations
    : Array.isArray(parsed.fileConnections)
    ? parsed.fileConnections
    : [];

  const fileConnections = rawConnections
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
    .map((item): FileConnection | null => {
      const from = typeof item.from === "string" && item.from.trim() ? item.from : "";
      const to = typeof item.to === "string" && item.to.trim() ? item.to : "";
      const relationship = typeof item.relationship === "string" && item.relationship.trim() ? item.relationship : "";

      if (!from || !to || !relationship) return null;

      return { from, to, relationship };
    })
    .filter((item): item is FileConnection => item !== null);

  const inferredRelations = fileConnections.map(({ from, to }) => ({ from, to }));
  const combinedRelations = relations.length > 0 ? relations : inferredRelations;
  const uniqueRelations = combinedRelations.filter(
    (relation, index, self) =>
      self.findIndex((item) => item.from === relation.from && item.to === relation.to) === index
  );

  // Normalize summary
  const rawSummary = typeof parsed.summary === "string" ? parsed.summary : parsed.onboardingSummary;
  const onboardingSummary =
    typeof rawSummary === "string" && rawSummary.trim().length > 50
      ? rawSummary
      : fallback.onboardingSummary;

  // Build final result with fallbacks
  const normalized: AIInsights = {
    techStack: techStack.length >= 3 ? techStack : fallback.techStack,
    keyFiles: keyFiles.length >= 3 ? keyFiles.slice(0, 7) : fallback.keyFiles,
    onboardingSummary,
    glossary: glossary.length >= 3 ? glossary.slice(0, 7) : fallback.glossary,
    architectureDiagram,
    directoryTree: directoryTree.length > 0 ? directoryTree : fallback.directoryTree,
    fileConnections: fileConnections.length > 0 ? fileConnections : fallback.fileConnections,
    relations: uniqueRelations.length > 0 ? uniqueRelations : fallback.relations,
  };

  return normalized;
}

function createAnalysisPrompt(context: RepoContext): string {
  const rootFileList = context.rootContents.join("\n");
  const fileList = context.files.slice(0, 100).join("\n");
  const packageFileContent = Object.entries(context.packageFiles)
    .map(([path, content]) => `--- ${path} ---\n${truncate(content, 6000)}`)
    .join("\n\n");

  return `You are an expert software architect. Analyze the GitHub repository at ${context.repoUrl}.

Repository: ${context.name}
Description: ${context.description || "No description provided"}
Primary Language: ${context.language || "Unknown"}
Stars: ${context.stars} | Forks: ${context.forks}
Total Files: ${context.files.length}

---

ROOT DIRECTORY STRUCTURE:
${rootFileList || "Not available"}

---

FILE PATHS (top 100):
${fileList || "Not available"}

---

README CONTENT:
${context.readmeContent ? truncate(context.readmeContent, 12000) : "README not found"}

---

PACKAGE/DEPENDENCY FILES:
${packageFileContent || "No package files found"}

---

TASK:
- Detect the project structure and identify the key directories that define the application, modules, APIs, and supporting layers.
- Identify core directories such as app, components, lib, api, routes, and shared utilities when present.
- Extract relationships between modules and directories in a concise, useful developer format.
- Keep output structured, concise, and developer-focused.

Ensure the response includes the following top-level fields:
- techStack
- summary
- keyFiles
- glossary
- relations

Return a JSON object with EXACTLY this structure:
{
  "repoName": "${context.name}",
  "description": "One line description of the project",
  "stats": {
    "stars": ${context.stars},
    "forks": ${context.forks},
    "files": ${context.files.length},
    "language": "${context.language || "Unknown"}"
  },
  "techStack": ["tech1", "tech2", "tech3", "tech4", "tech5"],
  "keyFiles": [
    {
      "name": "filename.py",
      "path": "full/path/filename.py",
      "description": "Concise explanation of this file's role",
      "category": "core|config|util|test|docs"
    }
  ],
  "summary": "Concise, developer-focused summary explaining the project's purpose, architecture, and how to get started.",
  "glossary": [
    {
      "term": "Domain term",
      "definition": "Clear explanation"
    }
  ],
  "relations": [
    {
      "from": "main.py",
      "to": "database.py",
      "relationship": "imports and initializes"
    }
  ],
  "architectureDiagram": "graph TD\\n  A[Entry Point - main.py] --> B[Core Module]\\n  B --> C[Database Layer]\\n  B --> D[API Layer]\\n  D --> E[Routes]\\n  C --> F[Models]\\n  E --> G[Controllers]",
  "directoryTree": [
    {
      "name": "src",
      "type": "folder",
      "children": [
        { "name": "main.py", "type": "file", "description": "Entry point" },
        { "name": "utils", "type": "folder", "children": [] }
      ]
    }
  ]
}

IMPORTANT: The architectureDiagram MUST be valid Mermaid.js syntax using 'graph TD' format. Show how the main modules connect to each other with labeled arrows.

CRITICAL RULES:
- Do NOT say "insufficient data" or "cannot determine"
- Infer intelligently from file structure and naming patterns
- Be specific and helpful, not generic
- Extract real module relationships for the 'relations' array
- Identify key structural directories within 'directoryTree'
- Keep descriptions concise and developer-focused
- Return ONLY valid JSON, no markdown code blocks, no explanations

Generate the JSON now:`;
}

function extractJson(text: string): string {
  const codeBlockMatch = text.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
  if (codeBlockMatch) return codeBlockMatch[1].trim();

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return text.slice(firstBrace, lastBrace + 1).trim();
  }

  return text.trim();
}

function parseAIResponse(text: string, context: RepoContext): AIInsights | null {
  try {
    const parsed = JSON.parse(extractJson(text)) as RawAIInsights;
    return normalizeAIInsights(parsed, context);
  } catch (error) {
    console.error("Error parsing AI response:", error);
    return null;
  }
}

async function generateWithGemini(context: RepoContext): Promise<AIInsights | null> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.log("Gemini API key not found, trying next provider...");
    return null;
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: createAnalysisPrompt(context) }],
            },
          ],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 4096,
          },
        }),
      }
    );

    if (!response.ok) {
      console.error("Gemini API error:", response.statusText);
      return null;
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    return typeof text === "string" ? parseAIResponse(text, context) : null;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return null;
  }
}

async function generateWithOpenRouter(context: RepoContext): Promise<AIInsights | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    console.log("OpenRouter API key not found, using fallback...");
    return null;
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      },
      body: JSON.stringify({
        model: "google/gemini-pro",
        messages: [
          {
            role: "user",
            content: createAnalysisPrompt(context),
          },
        ],
        temperature: 0.4,
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      console.error("OpenRouter API error:", response.statusText);
      return null;
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;

    return typeof text === "string" ? parseAIResponse(text, context) : null;
  } catch (error) {
    console.error("Error calling OpenRouter API:", error);
    return null;
  }
}

export async function generateAIInsights(context: RepoContext): Promise<AIInsights> {
  const geminiResult = await generateWithGemini(context);
  if (geminiResult) {
    console.log("Generated insights using Gemini API");
    return geminiResult;
  }

  const openRouterResult = await generateWithOpenRouter(context);
  if (openRouterResult) {
    console.log("Generated insights using OpenRouter API");
    return openRouterResult;
  }

  console.log("Using fallback insights because no AI provider returned valid JSON");
  return createFallbackInsights(context);
}

// Made with Bob
