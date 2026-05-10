import OpenAI from "openai";
import { adminDb } from "@/lib/firebase/admin";
import { ProductAnalysis } from "./ProductUnderstandingAgent";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "dummy",
});

export interface WeeklySchedule {
  week: number;
  focus: string;
  actionItems: string[];
}

export interface GrowthPlan {
  thirtyDayGoal: string;
  weeklySchedule: WeeklySchedule[];
  postingStrategy: string;
  contentThemes: string[];
}

export async function generateGrowthPlan(projectId: string, analysis: ProductAnalysis): Promise<GrowthPlan> {
  const prompt = `
    You are an expert SaaS Growth Hacker.
    Based on the following product analysis, generate a highly actionable 30-day marketing growth plan.

    Product Summary: ${analysis.productSummary}
    Ideal Customer Profile: ${analysis.ICP}
    Pain Points Solved: ${analysis.painPoints.join(", ")}
    Brand Tone: ${analysis.brandTone}
    Keywords: ${analysis.competitorKeywords.join(", ")}

    Output valid JSON matching this exact structure:
    {
      "thirtyDayGoal": "A clear, specific, and measurable goal for the first 30 days.",
      "weeklySchedule": [
        { "week": 1, "focus": "string", "actionItems": ["action 1", "action 2"] },
        { "week": 2, "focus": "string", "actionItems": ["action 1", "action 2"] },
        { "week": 3, "focus": "string", "actionItems": ["action 1", "action 2"] },
        { "week": 4, "focus": "string", "actionItems": ["action 1", "action 2"] }
      ],
      "postingStrategy": "A 2-3 sentence overview of which platforms to post on and how frequently.",
      "contentThemes": ["theme 1", "theme 2", "theme 3"]
    }
  `;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a highly analytical AI marketing growth expert. Always return valid JSON." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const resultText = completion.choices[0].message.content;
    if (!resultText) throw new Error("OpenAI returned an empty response.");

    const planResult = JSON.parse(resultText) as GrowthPlan;

    await adminDb.collection("projects").doc(projectId).collection("growthPlan").doc("latest").set({
      ...planResult,
      createdAt: new Date().toISOString(),
    });

    return planResult;
  } catch (error: any) {
    const mockPlan: GrowthPlan = {
      thirtyDayGoal: "Acquire the first 100 active beta users and establish a consistent brand presence across LinkedIn and Twitter.",
      weeklySchedule: [
        {
          week: 1,
          focus: "Foundation & Community Building",
          actionItems: [
            "Set up optimal social media profiles matching the brand tone.",
            "Identify and join 5 key niche communities (Reddit, Discord, Facebook).",
            "Write and publish an origin story / 'Why we built this' post."
          ]
        },
        {
          week: 2,
          focus: "Content Engine & Outreach",
          actionItems: [
            "Schedule 3 educational threads addressing the core pain points.",
            "Direct outreach (DM) to 20 potential ICP users asking for feedback.",
            "Engage with 15 thought leaders in the niche daily."
          ]
        },
        {
          week: 3,
          focus: "Lead Generation & Iteration",
          actionItems: [
            "Launch a free micro-tool or lead magnet (e.g. Notion template).",
            "A/B test two different landing page headlines based on week 2 feedback.",
            "Host a Twitter Space or LinkedIn Live discussing industry trends."
          ]
        },
        {
          week: 4,
          focus: "Scaling & Automation",
          actionItems: [
            "Analyze which content formats generated the highest engagement.",
            "Automate the highest performing content themes using buffer.",
            "Send out a feedback survey to the first batch of acquired users."
          ]
        }
      ],
      postingStrategy: "Prioritize LinkedIn and Twitter (X). Post 1x daily on Twitter focusing on snappy actionable advice, and 3x weekly on LinkedIn focusing on deep-dive case studies and professional networking.",
      contentThemes: [
        "Behind-the-scenes building (Build in Public)",
        "Educational tear-downs of industry pain points",
        "User success stories / micro-case studies"
      ]
    };

    await adminDb.collection("projects").doc(projectId).collection("growthPlan").doc("latest").set({
      ...mockPlan,
      createdAt: new Date().toISOString(),
      isMockData: true,
    });

    return mockPlan;
  }
}
