"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 overflow-hidden relative">
      {/* Soft background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
        className="max-w-3xl text-center z-10"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-8 rounded-full bg-white/[0.03] border border-white/10 text-sm text-muted-foreground">
          <Zap className="w-4 h-4 text-indigo-400" />
          <span>v1.0 is now live</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-semibold tracking-tighter mb-6 text-foreground">
          Your AI Growth Team on <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Autopilot</span>
        </h1>
        
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-normal">
          Drop your product URL. Our agent creates, schedules, and optimizes your marketing content across Twitter and LinkedIn.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link href="/login">
            <Button size="lg" className="h-12 px-8 text-base rounded-xl font-medium">
              Start Growing Free <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
