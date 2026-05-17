export interface GitHubRepoResponse {
  name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  default_branch: string;
  owner: {
    login: string;
  };
}

export interface GitHubTreeResponse {
  tree: Array<{
    path: string;
    mode: string;
    type: string;
    sha: string;
    size?: number;
    url: string;
  }>;
  truncated: boolean;
}

export interface DirectoryTreeNode {
  name: string;
  type: "file" | "folder";
  description?: string;
  children?: DirectoryTreeNode[];
}

export interface FileConnection {
  from: string;
  to: string;
  relationship: string;
}

export interface ArchitectureRelation {
  from: string;
  to: string;
}

export interface AIInsights {
  techStack: string[];
  onboardingSummary: string;
  keyFiles: Array<{
    name: string;
    path: string;
    description: string;
  }>;
  glossary: Array<{
    term: string;
    definition: string;
  }>;
  architectureDiagram: string;
  directoryTree: DirectoryTreeNode[];
  fileConnections: FileConnection[];
  relations: ArchitectureRelation[];
}

export interface GitHubContentResponse {
  name: string;
  path: string;
  sha: string;
  size: number;
  url: string;
  html_url: string;
  git_url: string;
  download_url: string | null;
  type: string;
  content?: string;
  encoding?: string;
}

export interface AnalyzeResponse {
  success: boolean;
  data?: {
    name: string;
    description: string | null;
    stars: number;
    forks: number;
    primaryLanguage: string | null;
    files: string[];
    fileTree?: any;
    fileStats?: Record<string, number>;
    aiInsights?: AIInsights;
  };
  error?: string;
}

export interface AnalyzeRequest {
  repoUrl: string;
}

// Made with Bob
