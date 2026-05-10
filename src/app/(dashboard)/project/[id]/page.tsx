"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Loader2, ArrowLeft, Sparkles, Target, CheckCircle2, Megaphone, 
  Lightbulb, Link as LinkIcon, Rocket, Hash, CalendarDays, CircleDashed 
} from "lucide-react";
import { ProductAnalysis } from "@/lib/agents/ProductUnderstandingAgent";
import { GrowthPlan } from "@/lib/agents/GrowthPlannerAgent";

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<any>(null);
  const [analysis, setAnalysis] = useState<ProductAnalysis | null>(null);
  const [growthPlan, setGrowthPlan] = useState<GrowthPlan | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [error, setError] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const projectDoc = await getDoc(doc(db, "projects", projectId));
      if (!projectDoc.exists()) {
        setError("Project not found.");
        setLoading(false);
        return;
      }
      setProject({ id: projectDoc.id, ...projectDoc.data() });

      const analysisDoc = await getDoc(doc(db, "projects", projectId, "analysis", "latest"));
      if (analysisDoc.exists()) {
        setAnalysis(analysisDoc.data() as ProductAnalysis);
      }

      const planDoc = await getDoc(doc(db, "projects", projectId, "growthPlan", "latest"));
      if (planDoc.exists()) {
        setGrowthPlan(planDoc.data() as GrowthPlan);
      }
    } catch (err) {
      console.error("Failed to fetch project:", err);
      setError("Failed to load project details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchData();
    }
  }, [projectId]);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setError("");
    try {
      const res = await fetch("/api/agents/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          productUrl: project.productUrl,
          niche: project.niche,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed");

      setAnalysis(data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGeneratePlan = async () => {
    setGeneratingPlan(true);
    setError("");
    try {
      const res = await fetch("/api/agents/growth-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          analysis,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");

      setGrowthPlan(data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setGeneratingPlan(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <p className="text-rose-500 mb-4">{error}</p>
        <Button variant="outline" onClick={() => router.push("/dashboard")}>
          Go back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-6xl mx-auto pt-10 px-6 pb-20">
        {/* Header */}
        <div className="mb-8">
          <Button variant="ghost" className="mb-4 -ml-4 text-muted-foreground" onClick={() => router.push("/dashboard")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="min-w-0 flex-1 pr-4">
              <h1 className="text-3xl font-semibold tracking-tight truncate">{project.productName}</h1>
              <div className="flex items-center gap-3 mt-2 text-muted-foreground min-w-0">
                <span className="flex items-center min-w-0 truncate">
                  <LinkIcon className="w-4 h-4 mr-1 shrink-0" /> 
                  <span className="truncate">{project.productUrl}</span>
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs shrink-0">
                  {project.niche}
                </span>
              </div>
            </div>
            
            <Button 
              onClick={handleAnalyze}
              disabled={analyzing || !!analysis}
              className="shrink-0 h-11 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all min-w-[200px]"
            >
              {analyzing ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Scraping...</>
              ) : analysis ? (
                <><CheckCircle2 className="w-4 h-4 mr-2" /> Product Analyzed</>
              ) : (
                <><Sparkles className="w-4 h-4 mr-2" /> Analyze Product (Agent)</>
              )}
            </Button>
          </div>
        </div>

        {/* Empty State / Trigger */}
        {!analysis && !analyzing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-white/[0.08] rounded-2xl bg-card/20"
          >
            <div className="w-16 h-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4 border border-indigo-500/20">
              <Sparkles className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-xl font-medium mb-2">Ready to Analyze</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
              Our AI agent will scrape your landing page and automatically build your entire growth strategy and brand persona.
            </p>
          </motion.div>
        )}

        {/* Analysis Results Grid */}
        {analysis && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            <Card className="bg-card/50 border-white/[0.08] rounded-2xl overflow-hidden relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Lightbulb className="w-5 h-5 mr-2 text-indigo-400" />
                  Product Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {analysis.productSummary}
                </p>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-card/50 border-white/[0.08] rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Target className="w-5 h-5 mr-2 text-emerald-400" />
                    Ideal Customer Profile (ICP)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {analysis.ICP}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card/50 border-white/[0.08] rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Megaphone className="w-5 h-5 mr-2 text-amber-400" />
                    Brand Tone & Voice
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed">
                    {analysis.brandTone}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-card/50 border-white/[0.08] rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <CheckCircle2 className="w-5 h-5 mr-2 text-rose-400" />
                    Solved Pain Points
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {analysis.painPoints.map((point, i) => (
                      <li key={i} className="flex items-start">
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500/50 mt-2 mr-3 shrink-0" />
                        <span className="text-muted-foreground">{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-card/50 border-white/[0.08] rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 text-fuchsia-400" />
                    Competitor / SEO Keywords
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {analysis.competitorKeywords.map((kw, i) => (
                      <span key={i} className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-sm text-muted-foreground">
                        {kw}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        )}

        {/* Growth Plan Section */}
        {analysis && !growthPlan && !generatingPlan && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 flex flex-col items-center justify-center py-20 text-center border border-dashed border-indigo-500/20 rounded-2xl bg-indigo-500/5"
          >
            <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center mb-4 border border-indigo-500/30">
              <Rocket className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-xl font-medium mb-2 text-indigo-300">Phase 2: Growth Execution</h3>
            <p className="text-muted-foreground max-w-md mb-6">
              Now that we understand the product, let the agent generate a step-by-step 30-day marketing plan.
            </p>
            <Button 
              onClick={handleGeneratePlan}
              className="h-11 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-500/20 px-8"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Generate 30-Day Growth Plan
            </Button>
          </motion.div>
        )}

        {generatingPlan && (
           <div className="mt-12 py-20 flex flex-col items-center justify-center bg-card/20 rounded-2xl border border-white/[0.08]">
             <Loader2 className="w-8 h-8 animate-spin text-indigo-400 mb-4" />
             <p className="text-muted-foreground animate-pulse">Building your 30-day strategy...</p>
           </div>
        )}

        {/* Render Timeline UI */}
        {growthPlan && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-16 space-y-8"
          >
            <div className="flex items-center gap-4">
              <div className="h-10 w-1 bg-indigo-500 rounded-full" />
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">30-Day Growth Plan</h2>
                <p className="text-muted-foreground text-sm mt-1">Your AI-generated execution roadmap.</p>
              </div>
            </div>

            {/* Strategic Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-indigo-950/20 border-indigo-500/20 rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center text-indigo-300">
                    <Target className="w-5 h-5 mr-2" />
                    30-Day Goal
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-indigo-100/80 leading-relaxed font-medium">
                    {growthPlan.thirtyDayGoal}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card/50 border-white/[0.08] rounded-2xl">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center">
                    <Hash className="w-5 h-5 mr-2 text-blue-400" />
                    Content Themes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {growthPlan.contentThemes.map((theme, i) => (
                      <span key={i} className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-sm text-muted-foreground">
                        {theme}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-card/50 border-white/[0.08] rounded-2xl">
              <CardContent className="p-6">
                 <div className="flex items-center mb-3">
                    <Megaphone className="w-5 h-5 mr-2 text-amber-400" />
                    <h3 className="font-medium text-lg">Posting Strategy</h3>
                 </div>
                 <p className="text-muted-foreground ml-7 leading-relaxed">{growthPlan.postingStrategy}</p>
              </CardContent>
            </Card>

            {/* Timeline UI */}
            <div className="pt-8 pl-2">
              <h3 className="text-xl font-semibold mb-10 flex items-center">
                <CalendarDays className="w-5 h-5 mr-3 text-indigo-400" />
                Weekly Execution Schedule
              </h3>
              
              <div className="relative border-l-2 border-white/[0.08] ml-4 md:ml-6 space-y-12">
                {growthPlan.weeklySchedule.map((weekData, index) => (
                  <motion.div 
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="relative pl-8 md:pl-12"
                  >
                    {/* Timeline Node */}
                    <div className="absolute -left-[17px] top-0 w-8 h-8 rounded-full bg-background border-2 border-indigo-500/50 flex items-center justify-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                    </div>
                    
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-indigo-400 tracking-wider uppercase mb-1">
                        Week {weekData.week}
                      </span>
                      <h4 className="text-xl font-medium mb-4 text-gray-200">{weekData.focus}</h4>
                      
                      <div className="space-y-3 bg-card/30 border border-white/[0.08] rounded-xl p-5">
                        {weekData.actionItems.map((item, i) => (
                          <div key={i} className="flex items-start group">
                            <CircleDashed className="w-4 h-4 mr-3 mt-1 text-muted-foreground group-hover:text-indigo-400 transition-colors shrink-0" />
                            <span className="text-muted-foreground leading-relaxed group-hover:text-gray-300 transition-colors">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

          </motion.div>
        )}
      </main>
    </div>
  );
}
