import { NextRequest, NextResponse } from "next/server";
import type {
  AnalyzeRequest,
  AnalyzeResponse,
  GitHubRepoResponse,
  GitHubTreeResponse,
  GitHubContentResponse,
} from "@/lib/types";
import { generateAIInsights } from "@/lib/ai-service";

/**
 * Extract owner and repo name from GitHub URL
 */
function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  try {
    const urlObj = new URL(url);
    
    // Support both github.com and www.github.com
    if (!urlObj.hostname.includes("github.com")) {
      return null;
    }

    // Extract path parts: /owner/repo or /owner/repo.git
    const pathParts = urlObj.pathname.split("/").filter(Boolean);
    
    if (pathParts.length < 2) {
      return null;
    }

    const owner = pathParts[0];
    const repo = pathParts[1].replace(/\.git$/, ""); // Remove .git suffix if present

    return { owner, repo };
  } catch {
    return null;
  }
}

/**
 * Fetch repository details from GitHub API
 */
async function fetchRepoDetails(
  owner: string,
  repo: string
): Promise<GitHubRepoResponse> {
  const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: {
      Accept: "application/vnd.github.v3+json",
      // Add GitHub token if available for higher rate limits
      ...(process.env.GITHUB_TOKEN && {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      }),
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Repository not found");
    }
    if (response.status === 403) {
      throw new Error("GitHub API rate limit exceeded");
    }
    throw new Error(`GitHub API error: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Fetch root repository contents from GitHub API
 */
async function fetchRootContents(
  owner: string,
  repo: string
): Promise<GitHubContentResponse[]> {
  const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents`, {
    headers: {
      Accept: "application/vnd.github.v3+json",
      ...(process.env.GITHUB_TOKEN && {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      }),
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch repository contents: ${response.statusText}`);
  }

  const data = await response.json();
  return Array.isArray(data) ? data : [];
}

/**
 * Fetch file tree recursively from GitHub API
 */
async function fetchFileTree(
  owner: string,
  repo: string,
  branch: string
): Promise<string[]> {
  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
    {
      headers: {
        Accept: "application/vnd.github.v3+json",
        ...(process.env.GITHUB_TOKEN && {
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        }),
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch file tree: ${response.statusText}`);
  }

  const data: GitHubTreeResponse = await response.json();

  // Filter to only include files (not directories) and extract paths
  const files = data.tree
    .filter((item) => item.type === "blob")
    .map((item) => item.path);

  return files;
}

/**
 * Fetch README content from GitHub API
 */
async function fetchReadme(
  owner: string,
  repo: string
): Promise<string | null> {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/readme`,
      {
        headers: {
          Accept: "application/vnd.github.v3.raw",
          ...(process.env.GITHUB_TOKEN && {
            Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          }),
        },
      }
    );

    if (!response.ok) {
      console.log("README not found or inaccessible");
      return null;
    }

    return await response.text();
  } catch (error) {
    console.error("Error fetching README:", error);
    return null;
  }
}

/**
 * Fetch package/dependency files from GitHub API
 */
async function fetchPackageFiles(
  owner: string,
  repo: string,
  rootContents: GitHubContentResponse[]
): Promise<Record<string, string>> {
  const packageFiles: Record<string, string> = {};
  const packageFileNames = new Set([
    "package.json",
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
    "requirements.txt",
    "setup.py",
    "pyproject.toml",
    "Cargo.toml",
    "go.mod",
    "go.sum",
    "pom.xml",
    "build.gradle",
    "build.gradle.kts",
    "composer.json",
    "Gemfile",
  ]);

  const packageEntries = rootContents.filter(
    (item) => item.type === "file" && packageFileNames.has(item.name)
  );

  for (const entry of packageEntries) {
    try {
      if (entry.download_url) {
        const rawResponse = await fetch(entry.download_url, {
          headers: {
            Accept: "text/plain",
            ...(process.env.GITHUB_TOKEN && {
              Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
            }),
          },
        });

        if (rawResponse.ok) {
          packageFiles[entry.path] = await rawResponse.text();
          continue;
        }
      }

      const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${entry.path}`, {
        headers: {
          Accept: "application/vnd.github.v3+json",
          ...(process.env.GITHUB_TOKEN && {
            Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
          }),
        },
      });

      if (response.ok) {
        const data: GitHubContentResponse = await response.json();
        if (data.content && data.encoding === "base64") {
          const content = Buffer.from(data.content, "base64").toString("utf-8");
          packageFiles[entry.path] = content;
        }
      }
    } catch (error) {
      console.error(`Error fetching package file ${entry.path}:`, error);
      continue;
    }
  }

  return packageFiles;
}

/**
 * Convert file paths into a nested tree structure
 */
function generateFileTree(files: string[]): object {
  const tree: any = {};

  files.forEach((path) => {
    const parts = path.split("/");
    let current = tree;

    parts.forEach((part, index) => {
      if (index === parts.length - 1) {
        current[part] = null;
      } else {
        if (!current[part]) {
          current[part] = {};
        }
        current = current[part];
      }
    });
  });

  return tree;
}

/**
 * Generate file type statistics
 */
function generateFileStats(files: string[]): Record<string, number> {
  const stats: Record<string, number> = {};

  files.forEach((file) => {
    const parts = file.split(".");
    if (parts.length > 1) {
      const ext = parts[parts.length - 1].toLowerCase();
      stats[ext] = (stats[ext] || 0) + 1;
    } else {
      stats["no extension"] = (stats["no extension"] || 0) + 1;
    }
  });

  return stats;
}

/**
 * POST /api/analyze
 * Analyze a GitHub repository
 */
export async function POST(request: NextRequest) {
  try {
    const body: AnalyzeRequest = await request.json();

    // Validate request body
    if (!body.repoUrl || typeof body.repoUrl !== "string") {
      return NextResponse.json<AnalyzeResponse>(
        {
          success: false,
          error: "Invalid request: repoUrl is required",
        },
        { status: 400 }
      );
    }

    // Parse GitHub URL
    const parsed = parseGitHubUrl(body.repoUrl);
    if (!parsed) {
      return NextResponse.json<AnalyzeResponse>(
        {
          success: false,
          error: "Invalid GitHub URL format",
        },
        { status: 400 }
      );
    }

    const { owner, repo } = parsed;

    // Fetch repository details
    const repoDetails = await fetchRepoDetails(owner, repo);

    // Fetch root repository contents
    const rootContents = await fetchRootContents(owner, repo);

    // Fetch file tree
    const files = await fetchFileTree(owner, repo, repoDetails.default_branch);

    // Generate file tree structure
    const fileTree = generateFileTree(files);

    // Generate file stats
    const fileStats = generateFileStats(files);

    // Fetch README content
    const readmeContent = await fetchReadme(owner, repo);

    // Fetch package/dependency files
    const packageFiles = await fetchPackageFiles(owner, repo, rootContents);

    // Generate AI insights with enhanced context
    const aiInsights = await generateAIInsights({
      repoUrl: body.repoUrl,
      name: repoDetails.name,
      description: repoDetails.description,
      language: repoDetails.language,
      stars: repoDetails.stargazers_count,
      forks: repoDetails.forks_count,
      files,
      rootContents: rootContents.map((item) => `${item.type}: ${item.path}`),
      readmeContent,
      packageFiles,
    });

    // Return successful response with AI insights
    return NextResponse.json<AnalyzeResponse>(
      {
        success: true,
        data: {
          name: repoDetails.name,
          description: repoDetails.description,
          stars: repoDetails.stargazers_count,
          forks: repoDetails.forks_count,
          primaryLanguage: repoDetails.language,
          files,
          fileTree,
          fileStats,
          aiInsights,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error analyzing repository:", error);

    // Handle specific error types
    if (error instanceof Error) {
      return NextResponse.json<AnalyzeResponse>(
        {
          success: false,
          error: error.message,
        },
        { status: 500 }
      );
    }

    // Generic error response
    return NextResponse.json<AnalyzeResponse>(
      {
        success: false,
        error: "An unexpected error occurred",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/analyze
 * Return method not allowed for GET requests
 */
export async function GET() {
  return NextResponse.json<AnalyzeResponse>(
    {
      success: false,
      error: "Method not allowed. Use POST request.",
    },
    { status: 405 }
  );
}

// Made with Bob
