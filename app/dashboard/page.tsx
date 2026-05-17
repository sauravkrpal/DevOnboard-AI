"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import * as LucideIcons from "lucide-react";
import type { AnalyzeResponse } from "@/lib/types";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";

const {
  Code2,
  Star,
  GitFork,
  FileCode,
  ArrowLeft,
  Loader2,
  AlertCircle,
  Sparkles,
  BookOpen,
  Layers,
  Copy,
  Check,
  RefreshCw,
  ExternalLink
} = LucideIcons;

const loadingSteps = [
  "Fetching repository data...",
  "Analyzing project structure...",
  "Detecting tech stack...",
  "Generating AI insights..."
];

const cardInteraction = "transition-all duration-200 hover:translate-y-[-2px] hover:shadow-lg";

export default function Dashboard() {
  return (
    <Suspense fallback={<DashboardLoadingShell />}>
      <DashboardContent />
    </Suspense>
  );
}

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const repoUrl = searchParams.get("repo");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalyzeResponse["data"] | null>(null);
  const [copied, setCopied] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [startTime] = useState(Date.now());
  const [analysisTime, setAnalysisTime] = useState<number | null>(null);

  const fetchData = useCallback(async () => {
    if (!repoUrl) {
      setError("No repository URL provided");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setData(null);
    setLoadingStep(0);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ repoUrl }),
      });

      const result: AnalyzeResponse = await response.json();

      if (!result.success) {
        setError(result.error || "Failed to analyze repository");
        return;
      }

      setData(result.data || null);
      setAnalysisTime(Math.round((Date.now() - startTime) / 1000));
    } catch (err) {
      setError("An unexpected error occurred");
      console.error("Error fetching repository data:", err);
    } finally {
      setIsLoading(false);
    }
  }, [repoUrl]);

  useEffect(() => {
    // The dashboard should fetch whenever the repository query changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData();
  }, [fetchData]);

  const handleReanalyze = () => {
    fetchData();
  };

  // Cycle through loading steps
  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingSteps.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [isLoading]);

  const handleCopySummary = async () => {
    if (!data?.aiInsights?.onboardingSummary) return;
    
    try {
      await navigator.clipboard.writeText(data.aiInsights.onboardingSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white">
        {/* Navigation */}
        <nav className="border-b border-white/10 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-2">
                <Code2 className="w-6 h-6" />
                <span className="text-lg font-semibold">DevOnboard AI</span>
              </div>
            </div>
          </div>
        </nav>

        {/* Loading Content */}
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
          <div className="space-y-8">
            {/* Header Skeleton */}
            <div className="space-y-3">
              <div className="h-12 w-2/3 bg-white/10 rounded-lg animate-pulse" />
              <div className="h-6 w-1/2 bg-white/5 rounded-lg animate-pulse" />
            </div>

            {/* Stats Grid Skeleton */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i}>
                  <CardHeader className="pb-3">
                    <div className="h-4 w-16 bg-white/10 rounded animate-pulse" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-8 w-20 bg-white/10 rounded animate-pulse" />
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Loading Status */}
            <div className="flex flex-col items-center gap-4 py-8">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Loader2 className="w-10 h-10 text-white/60" />
              </motion.div>
              
              <div className="h-6 flex items-center justify-center">
                <motion.p
                  key={loadingStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="text-white/80 font-medium"
                >
                  {loadingSteps[loadingStep]}
                </motion.p>
              </div>

              <div className="flex gap-2">
                {loadingSteps.map((_, index) => (
                  <motion.div
                    key={index}
                    className="w-2 h-2 rounded-full bg-white/20"
                    animate={{
                      backgroundColor: index === loadingStep ? "rgba(255, 255, 255, 0.6)" : "rgba(255, 255, 255, 0.2)",
                      scale: index === loadingStep ? 1.2 : 1
                    }}
                    transition={{ duration: 0.3 }}
                  />
                ))}
              </div>
            </div>

            {/* Summary Card Skeleton */}
            <Card className="border-white/20 bg-white/5">
              <CardHeader className="pb-4">
                <div className="h-7 w-48 bg-white/10 rounded animate-pulse mb-2" />
                <div className="h-4 w-64 bg-white/5 rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-4 w-full bg-white/10 rounded animate-pulse" />
                  <div className="h-4 w-full bg-white/10 rounded animate-pulse" />
                  <div className="h-4 w-3/4 bg-white/10 rounded animate-pulse" />
                </div>
              </CardContent>
            </Card>

            {/* Additional Cards Skeleton */}
            <div className="space-y-6">
              {[...Array(2)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="h-6 w-32 bg-white/10 rounded animate-pulse mb-2" />
                    <div className="h-4 w-48 bg-white/5 rounded animate-pulse" />
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[...Array(3)].map((_, j) => (
                        <div key={j} className="h-4 w-full bg-white/10 rounded animate-pulse" />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-black text-white">
        <nav className="border-b border-white/10 bg-black/50 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-2">
                <Code2 className="w-6 h-6" />
                <span className="text-lg font-semibold">DevOnboard AI</span>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-6 py-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-6 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-red-400/10 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-400" />
            </div>
            <h1 className="text-3xl font-bold">Analysis Failed</h1>
            <p className="text-white/60 max-w-md">{error}</p>
            <Button onClick={() => router.push("/")}>
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation - Sticky Header */}
      <nav className="border-b border-white/10 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Code2 className="w-6 h-6 text-violet-400" />
              <span className="text-lg font-semibold">DevOnboard AI</span>
              <span className="text-white/40">•</span>
              <span className="text-sm text-white/60 font-mono">{data.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(repoUrl || '', '_blank')}
                className="bg-slate-800/50 border-slate-700 hover:bg-slate-700"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                View on GitHub
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReanalyze}
                className="hover:bg-slate-800"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Re-analyze
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/")}
                className="hover:bg-slate-800"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        <motion.div
          initial="initial"
          animate="animate"
          variants={{
            animate: {
              transition: {
                staggerChildren: 0.05
              }
            }
          }}
          className="space-y-8"
        >
          {/* Stats Row - 4 cards */}
          <motion.div
            variants={fadeInUp}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-4 h-4 text-yellow-400" />
                <span className="text-xs text-slate-500 uppercase tracking-wide">Stars</span>
              </div>
              <div className="text-2xl font-bold text-white">{data.stars.toLocaleString()}</div>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <GitFork className="w-4 h-4 text-blue-400" />
                <span className="text-xs text-slate-500 uppercase tracking-wide">Forks</span>
              </div>
              <div className="text-2xl font-bold text-white">{data.forks.toLocaleString()}</div>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileCode className="w-4 h-4 text-green-400" />
                <span className="text-xs text-slate-500 uppercase tracking-wide">Files</span>
              </div>
              <div className="text-2xl font-bold text-white">{data.files.length.toLocaleString()}</div>
            </div>

            <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Code2 className="w-4 h-4 text-violet-400" />
                <span className="text-xs text-slate-500 uppercase tracking-wide">Language</span>
              </div>
              <div className="text-2xl font-bold text-white">{data.primaryLanguage || "N/A"}</div>
            </div>
          </motion.div>

          {/* AI Insights Section */}
          {data.aiInsights && (
            <>
              {/* SECTION 1: Onboarding Summary */}
              {data.aiInsights.onboardingSummary && data.aiInsights.onboardingSummary.length > 0 && (
                <motion.div variants={fadeInUp}>
                  <div className="bg-slate-900/50 backdrop-blur border-l-4 border-purple-500 border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Sparkles className="w-6 h-6 text-purple-400" />
                        <h2 className="text-2xl font-bold text-white">Onboarding Summary</h2>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopySummary}
                        className="hover:bg-slate-800"
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4 mr-2" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                    <p className="whitespace-pre-line text-base leading-relaxed text-slate-300">
                      {data.aiInsights.onboardingSummary}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* SECTION 2: Tech Stack */}
              {data.aiInsights.techStack && data.aiInsights.techStack.length > 0 && (
                <motion.div variants={fadeInUp}>
                  <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Layers className="w-5 h-5 text-violet-400" />
                      <h2 className="text-xl font-semibold text-white">Tech Stack</h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {data.aiInsights.techStack.map((tech, index) => (
                        <motion.div
                          key={tech}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.03 }}
                          className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-500/10 to-purple-500/10 border border-violet-500/20 text-sm font-medium text-violet-300"
                        >
                          {tech}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECTION 3: File Structure */}
              {data.fileTree && Object.keys(data.fileTree).length > 0 && (
                <motion.div variants={fadeInUp}>
                  <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <LucideIcons.FolderTree className="w-5 h-5 text-violet-400" />
                      <h2 className="text-xl font-semibold text-white">File Structure</h2>
                    </div>
                    <div className="max-h-64 overflow-y-auto pr-2 custom-scrollbar font-mono text-sm">
                      <FileTreeView tree={data.fileTree} />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECTION 4: File Distribution */}
              {data.fileStats && Object.values(data.fileStats).some((count) => count > 0) && (
                <motion.div variants={fadeInUp}>
                  <FileDistributionChart stats={data.fileStats} />
                </motion.div>
              )}

              {/* SECTION 5: Key Files */}
              {data.aiInsights.keyFiles && data.aiInsights.keyFiles.length > 0 && (
                <motion.div variants={fadeInUp}>
                  <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <FileCode className="w-5 h-5 text-violet-400" />
                      <h2 className="text-xl font-semibold text-white">Key Files</h2>
                    </div>
                    <div className="space-y-3">
                      {data.aiInsights.keyFiles.map((file, index) => (
                        <motion.div
                          key={file.path}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="p-3 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-violet-500/50 transition-colors"
                        >
                          <div className="font-mono text-sm text-violet-300 mb-1">{file.path}</div>
                          <div className="text-xs text-slate-400">{file.description}</div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECTION 6: Architecture Relationships */}
              {data.aiInsights.relations && data.aiInsights.relations.length > 0 && (
                <motion.div variants={fadeInUp}>
                  <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-violet-400 text-lg">→</span>
                      <h2 className="text-xl font-semibold text-white">Architecture Relationships</h2>
                    </div>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap gap-3">
                        {data.aiInsights.relations.map((relation) => (
                          <div
                            key={`${relation.from}-${relation.to}`}
                            className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800/70 px-4 py-2 text-sm text-slate-200"
                          >
                            <span className="font-medium text-violet-300">{relation.from}</span>
                            <span className="text-slate-500">→</span>
                            <span className="text-slate-100">{relation.to}</span>
                          </div>
                        ))}
                      </div>
                      {data.aiInsights.relations.length === 1 && (
                        <p className="text-sm text-slate-500">This is the primary module relationship detected in the repository.</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECTION 7: Glossary */}
              {data.aiInsights.glossary && data.aiInsights.glossary.length > 0 && (
                <motion.div variants={fadeInUp}>
                  <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <BookOpen className="w-5 h-5 text-violet-400" />
                      <h2 className="text-xl font-semibold text-white">Glossary</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {data.aiInsights.glossary.map((item, index) => (
                        <motion.div
                          key={item.term}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.03 }}
                          className="p-3 rounded-lg bg-slate-800/50 border border-slate-700"
                        >
                          <div className="font-semibold text-white text-sm mb-1">{item.term}</div>
                          <div className="text-xs text-slate-400">{item.definition}</div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* SECTION 8: Architecture Diagram (Mermaid) */}
              {data.aiInsights.architectureDiagram && data.aiInsights.architectureDiagram.trim().length > 0 && (
                <motion.div variants={fadeInUp}>
                  <ArchitectureDiagram diagram={data.aiInsights.architectureDiagram} />
                </motion.div>
              )}

              {/* Architecture Overview removed as requested */}
            </>
          )}

          {/* Footer */}
          <motion.div variants={fadeInUp} className="pt-8 border-t border-slate-800">
            <div className="flex items-center justify-between text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>Powered by IBM Bob AI</span>
              </div>
              {analysisTime && (
                <span>Generated in {analysisTime} seconds</span>
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

function FileTreeItem({ name, value, level }: { name: string; value: any; level: number }) {
  const isFolder = value !== null;
  
  return (
    <div style={{ paddingLeft: `${level * 16}px` }} className="font-mono text-sm py-0.5">
      <span className={isFolder ? "text-blue-400 font-semibold" : "text-slate-300"}>
        {isFolder ? "📁 " : "📄 "}{name}
      </span>
      {isFolder && Object.entries(value).map(([childName, childValue]) => (
        <FileTreeItem key={childName} name={childName} value={childValue} level={level + 1} />
      ))}
    </div>
  );
}

function FileTreeView({ tree }: { tree: any }) {
  if (!tree) return null;

  return (
    <div className="space-y-1">
      {Object.entries(tree).map(([name, value]) => (
        <FileTreeItem key={name} name={name} value={value} level={0} />
      ))}
    </div>
  );
}

function FileDistributionChart({ stats }: { stats: Record<string, number> }) {
  const entries = Object.entries(stats)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const total = entries.reduce((sum, [, count]) => sum + count, 0) || 1;

  return (
    <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <LucideIcons.BarChart3 className="w-5 h-5 text-violet-400" />
        <h2 className="text-xl font-semibold text-white">File Distribution</h2>
      </div>
      {entries.length === 0 ? (
        <p className="text-sm text-slate-400">No file distribution data available.</p>
      ) : (
        <div className="space-y-3">
          {entries.map(([ext, count]) => {
            const width = Math.max(10, Math.round((count / total) * 100));
            const percent = Math.round((count / total) * 100);
            return (
              <div key={ext} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-300 font-medium min-w-[3rem]">
                    {ext === "no extension" ? "Other" : ext.toUpperCase()}
                  </span>
                  <span className="text-slate-500">{count} • {percent}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-500"
                    style={{ width: `${width}%`, transition: 'width 0.3s ease' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DashboardLoadingShell() {
  return (
    <div className="min-h-screen bg-black text-white">
      <nav className="border-b border-white/10 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Code2 className="w-6 h-6" />
              <span className="text-lg font-semibold">DevOnboard AI</span>
            </div>
          </div>
        </div>
      </nav>
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <div className="h-12 w-2/3 bg-white/10 rounded-lg animate-pulse" />
      </div>
    </div>
  );
}

// Made with Bob
