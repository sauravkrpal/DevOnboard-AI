"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import * as LucideIcons from "lucide-react";

const {
  AlertCircle,
  ArrowRight,
  BrainCircuit,
  Clock3,
  Code2,
  GitFork,
  Loader2,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
} = LucideIcons;

const demoRepos = [
  { label: "React", url: "https://github.com/facebook/react", color: "text-cyan-300" },
  { label: "Next.js", url: "https://github.com/vercel/next.js", color: "text-white" },
  { label: "Node.js", url: "https://github.com/nodejs/node", color: "text-emerald-300" },
  { label: "Python", url: "https://github.com/python/cpython", color: "text-sky-300" },
  { label: "TypeScript", url: "https://github.com/microsoft/TypeScript", color: "text-blue-300" },
];

const features = [
  {
    icon: Zap,
    title: "Instant Analysis",
    description: "Analyze any public repository and surface the files, patterns, and decisions that matter.",
  },
  {
    icon: BrainCircuit,
    title: "Smart Tech Detection",
    description: "Automatically detect frameworks, libraries, tooling, and architecture signals.",
  },
  {
    icon: Rocket,
    title: "Faster Onboarding",
    description: "Turn unfamiliar codebases into clear next steps for new developers in minutes.",
  },
];

const stats = [
  { icon: GitFork, value: "10K+", label: "Repositories Analyzed" },
  { icon: Clock3, value: "2 min", label: "Average Analysis Time" },
  { icon: Code2, value: "50+", label: "Languages Supported" },
  { icon: ShieldCheck, value: "99.9%", label: "Analysis Accuracy" },
];

export default function Home() {
  const router = useRouter();
  const [repoUrl, setRepoUrl] = useState("");
  const [isLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const isValidGitHubUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.includes("github.com") && urlObj.pathname.split("/").filter(Boolean).length >= 2;
    } catch {
      return false;
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 300);
  };

  const handleAnalyze = () => {
    setError(null);
    setShake(false);

    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL");
      triggerShake();
      return;
    }

    if (!isValidGitHubUrl(repoUrl)) {
      setError("Please enter a valid GitHub repository URL");
      triggerShake();
      return;
    }

    router.push(`/dashboard?repo=${encodeURIComponent(repoUrl)}`);
  };

  const fadeInUp = {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, ease: "easeOut" },
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#03040b] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_32%,rgba(126,52,255,0.30),transparent_28%),radial-gradient(circle_at_78%_32%,rgba(103,70,255,0.20),transparent_25%),linear-gradient(180deg,rgba(3,4,11,0)_0%,#03040b_86%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:96px_96px] [mask-image:radial-gradient(ellipse_at_center,black_0%,transparent_72%)]" />

      <nav className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <motion.div className="flex items-center gap-3" initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }}>
          <div className="grid h-12 w-12 place-items-center rounded-xl border border-violet-400/70 bg-violet-500/15 shadow-[0_0_32px_rgba(139,92,246,0.45)]">
            <Code2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="text-lg font-semibold leading-tight">
              DevOnboard <span className="text-violet-300">AI</span>
            </div>
            <p className="text-xs font-medium text-white/55">Powered by IBM Bob</p>
          </div>
        </motion.div>

        <div className="hidden items-center gap-10 text-sm font-medium text-white/60 md:flex">
          <a href="#features" className="transition hover:text-white">Features</a>
          <a href="#how-it-works" className="transition hover:text-white">How it Works</a>
          <a href="#pricing" className="transition hover:text-white">Pricing</a>
          <a href="#docs" className="transition hover:text-white">Docs</a>
        </div>

        <motion.div className="flex items-center gap-3" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }}>
          <Button variant="outline" size="sm" className="hidden h-11 rounded-full border-white/15 bg-white/[0.03] px-4 text-white/90 hover:bg-white/10 sm:inline-flex">
            <Star className="h-4 w-4" />
            Star on GitHub
            <span className="text-white/50">2.3k</span>
          </Button>
          <Button size="sm" className="hidden h-11 rounded-xl bg-violet-500 px-5 text-white shadow-[0_0_28px_rgba(139,92,246,0.45)] hover:bg-violet-400 sm:inline-flex">
            Sign In
          </Button>
        </motion.div>
      </nav>

      <section className="relative z-10 mx-auto flex max-w-7xl flex-col px-5 pb-8 pt-12 sm:px-8 sm:pt-16 lg:pt-20">
        <motion.div className="mx-auto max-w-5xl text-center" initial="initial" animate="animate">
          <motion.div variants={fadeInUp} className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-300/25 bg-violet-500/10 px-5 py-2 text-sm font-medium text-violet-100 shadow-[0_0_36px_rgba(139,92,246,0.18)]">
            <Sparkles className="h-4 w-4 text-violet-300" />
            Powered by IBM Bob AI
          </motion.div>

          <motion.h1 variants={fadeInUp} className="mx-auto max-w-4xl text-balance text-4xl font-bold leading-[0.98] tracking-normal sm:text-6xl lg:text-7xl">
            Understand Any
            <span className="block bg-gradient-to-r from-white via-violet-200 to-violet-500 bg-clip-text text-transparent">
              Codebase Instantly
            </span>
          </motion.h1>

          <motion.p variants={fadeInUp} className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-white/62 sm:text-xl">
            AI-powered repository analysis that transforms complex codebases into clear, actionable insights in seconds.
          </motion.p>

          <motion.div variants={fadeInUp} className="mx-auto mt-9 max-w-4xl">
            <div className={`rounded-2xl border border-violet-300/35 bg-[#0b0d1a]/90 p-3 shadow-[0_0_70px_rgba(126,52,255,0.22)] backdrop-blur-2xl ${shake ? "animate-shake" : ""}`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-4 rounded-xl px-2 py-1">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/10 bg-white/10">
                    <GitFork className="h-6 w-6 text-white" />
                  </div>
                  <Input
                    type="url"
                    placeholder="https://github.com/owner/repository"
                    value={repoUrl}
                    onChange={(event) => {
                      setRepoUrl(event.target.value);
                      if (error) setError(null);
                    }}
                    onKeyDown={(event) => event.key === "Enter" && handleAnalyze()}
                    className={`h-14 border-0 bg-transparent px-0 text-base text-white shadow-none outline-none placeholder:text-white/45 focus-visible:border-0 focus-visible:ring-0 sm:text-lg ${error ? "placeholder:text-red-300" : ""}`}
                    disabled={isLoading}
                    aria-label="GitHub repository URL"
                  />
                </div>
                <div className="hidden h-12 w-px bg-white/10 sm:block" />
                <Button
                  size="lg"
                  className="h-14 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-7 font-semibold text-white shadow-[0_12px_40px_rgba(139,92,246,0.35)] hover:from-violet-400 hover:to-fuchsia-400"
                  onClick={handleAnalyze}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      Analyze Repository
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>

            {error && (
              <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex items-center justify-center gap-2 text-sm text-red-300">
                <AlertCircle className="h-4 w-4" />
                {error}
              </motion.p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-sm text-white/58">
              <span>Trusted by developers working with</span>
              {demoRepos.map((repo) => (
                <button
                  key={repo.label}
                  type="button"
                  onClick={() => setRepoUrl(repo.url)}
                  disabled={isLoading}
                  className={`rounded-full px-1 font-medium transition hover:text-white disabled:cursor-not-allowed disabled:opacity-50 ${repo.color}`}
                >
                  {repo.label}
                </button>
              ))}
              <span>and more...</span>
            </div>
          </motion.div>
        </motion.div>

        <motion.div id="features" className="mt-9 grid gap-5 lg:grid-cols-3" initial="initial" animate="animate">
          {features.map((feature) => (
            <motion.div key={feature.title} variants={fadeInUp}>
              <Card className="h-full rounded-2xl border-white/10 bg-[#0c1020]/78 p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl hover:border-violet-300/30 hover:bg-[#11152a]/90">
                <CardHeader className="mb-0 items-start gap-4 space-y-0 p-0 sm:flex-row sm:items-center sm:gap-5">
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-violet-300/20 bg-violet-500/15 text-violet-300">
                    <feature.icon className="h-8 w-8" />
                  </div>
                  <div className="text-left">
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                    <CardDescription className="mt-2 text-base leading-6 text-white/62">{feature.description}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <motion.div className="mt-9 grid gap-4 rounded-2xl border border-white/10 bg-[#0b0f20]/82 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.25 }}>
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center justify-center gap-4 px-4 py-3 lg:border-r lg:border-white/10 lg:last:border-r-0">
              <stat.icon className="h-9 w-9 text-violet-400" />
              <div>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-sm text-white/58">{stat.label}</div>
              </div>
            </div>
          ))}
        </motion.div>
      </section>
    </main>
  );
}

// Made with Bob
