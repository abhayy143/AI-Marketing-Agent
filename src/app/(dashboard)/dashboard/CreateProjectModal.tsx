"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Sparkles, Loader2 } from "lucide-react";
import { createProject } from "@/lib/firebase/firestore";
import { auth } from "@/lib/firebase/client";

export default function CreateProjectModal({ onProjectCreated }: { onProjectCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const productName = formData.get("productName") as string;
    const productUrl = formData.get("productUrl") as string;
    const niche = formData.get("niche") as string;
    const targetAudience = formData.get("targetAudience") as string;

    const user = auth.currentUser;

    if (!user) {
      setError("You must be logged in to create a project");
      setLoading(false);
      return;
    }

    try {
      await createProject({
        productName,
        productUrl,
        niche,
        targetAudience,
        createdBy: user.uid,
      });
      
      setOpen(false);
      onProjectCreated(); // Trigger a refetch in the parent component
    } catch (err: any) {
      console.error("Failed to create project", err);
      setError(err.message || "Failed to create project. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-500/20">
          <Plus className="w-4 h-4 mr-2" />
          Create Project
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl border-white/[0.08] bg-card/95 backdrop-blur-xl">
        <DialogHeader>
          <DialogTitle className="text-xl">New Campaign</DialogTitle>
          <DialogDescription>
            Enter your product details to generate an automated growth strategy.
          </DialogDescription>
        </DialogHeader>
        
        {error && (
          <div className="p-3 rounded-lg bg-rose-500/10 text-rose-500 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="productName">Product Name</Label>
            <Input 
              id="productName" 
              name="productName" 
              placeholder="e.g. GrowthAgent" 
              required 
              disabled={loading}
              className="bg-black/50 border-white/[0.08] rounded-xl"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="productUrl">Product URL</Label>
            <Input 
              id="productUrl" 
              name="productUrl" 
              type="url" 
              placeholder="https://yourproduct.com" 
              required 
              disabled={loading}
              className="bg-black/50 border-white/[0.08] rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="niche">Niche / Industry</Label>
            <Input 
              id="niche" 
              name="niche" 
              placeholder="e.g. AI SaaS, E-commerce" 
              required 
              disabled={loading}
              className="bg-black/50 border-white/[0.08] rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetAudience">Target Audience</Label>
            <Textarea 
              id="targetAudience" 
              name="targetAudience" 
              placeholder="Who is this product for? Keep it concise." 
              required 
              disabled={loading}
              className="bg-black/50 border-white/[0.08] rounded-xl resize-none h-20"
            />
          </div>

          <div className="pt-2">
            <Button type="submit" disabled={loading} className="w-full h-11 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 transition-all">
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              {loading ? "Creating..." : "Create Campaign"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
