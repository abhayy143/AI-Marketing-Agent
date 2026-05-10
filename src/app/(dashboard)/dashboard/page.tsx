"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { FolderGit2, Calendar, Target, Globe, Loader2, ArrowRight } from "lucide-react";
import CreateProjectModal from "./CreateProjectModal";
import { getUserProjects, ProjectData } from "@/lib/firebase/firestore";
import { auth } from "@/lib/firebase/client";
import { onAuthStateChanged } from "firebase/auth";

export default function DashboardPage() {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = async () => {
    setLoading(true);
    const user = auth.currentUser;
    if (user) {
      try {
        const data = await getUserProjects(user.uid);
        setProjects(data);
      } catch (error) {
        console.error("Failed to load projects", error);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        fetchProjects();
      } else {
        setProjects([]);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-6xl mx-auto pt-10 px-6 pb-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Your Campaigns</h1>
            <p className="text-muted-foreground mt-1">Manage and monitor your automated growth strategies.</p>
          </div>
          <CreateProjectModal onProjectCreated={fetchProjects} />
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-white/[0.08] rounded-2xl bg-card/20"
          >
            <div className="w-16 h-16 rounded-full bg-white/[0.03] flex items-center justify-center mb-4 border border-white/[0.08]">
              <FolderGit2 className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-medium mb-2">No campaigns yet</h3>
            <p className="text-muted-foreground max-w-sm mb-6">
              Create your first project to let the agent start generating content and strategies for your product.
            </p>
            <CreateProjectModal onProjectCreated={fetchProjects} />
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {projects.map((project, index) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={`/project/${project.id}`}>
                  <Card className="rounded-2xl border-white/[0.08] bg-card/50 hover:bg-card/80 transition-all cursor-pointer group h-full overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <CardContent className="p-6 flex flex-col h-full relative z-10">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center">
                          <FolderGit2 className="w-5 h-5 text-indigo-400" />
                        </div>
                        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/[0.04] text-muted-foreground border border-white/[0.04]">
                          {project.niche}
                        </span>
                      </div>
                      
                      <h3 className="text-xl font-semibold tracking-tight mb-2 group-hover:text-indigo-400 transition-colors flex items-center justify-between">
                        {project.productName}
                        <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                      </h3>
                      
                      <div className="space-y-2 mt-auto pt-4">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Globe className="w-4 h-4 mr-2 opacity-70" />
                          <span className="truncate">{project.productUrl.replace(/^https?:\/\//, '')}</span>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Target className="w-4 h-4 mr-2 opacity-70" />
                          <span className="truncate">{project.targetAudience}</span>
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4 mr-2 opacity-70" />
                          <span>
                            {project.createdAt?.seconds 
                              ? new Date(project.createdAt.seconds * 1000).toLocaleDateString()
                              : "Just now"}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
