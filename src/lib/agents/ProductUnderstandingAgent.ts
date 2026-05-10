import OpenAI from "openai";
import * as cheerio from "cheerio";
import { adminDb } from "@/lib/firebase/admin";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ProductAnalysis {
  productSummary: string;
  ICP: string;
  painPoints: string[];
  brandTone: string;
  competitorKeywords: string[];
}

async function scrapeUrl(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko)",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    $("script, style, noscript, iframe, img").remove();

    let text = $("body").text();
    text = text.replace(/\s+/g, " ").trim();
    
    return text.substring(0, 30000);
  } catch (error) {
    throw error;
  }
}

export async function analyzeProduct(projectId: string, productUrl: string, niche?: string): Promise<ProductAnalysis> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const websiteText = await scrapeUrl(productUrl);

  if (!websiteText || websiteText.length < 50) {
    throw new Error("Could not extract meaningful text from the provided URL.");
  }

  const prompt = `
    You are an expert SaaS product architect and marketer. 
    Analyze the following extracted landing page text for a product.
    ${niche ? `The product is in the following niche/industry: ${niche}` : ""}
    
    Extract and generate the following information:
    - productSummary: A concise 2-3 sentence summary of what the product does and its core value proposition.
    - ICP: A detailed description of the Ideal Customer Profile (who buys this).
    - painPoints: A list of 3-5 specific pain points this product solves.
    - brandTone: The brand's tone of voice (e.g., "Professional, authoritative, and direct").
    - competitorKeywords: A list of 5-8 SEO keywords or competitor terms this product targets.

    Landing Page Text:
    """
    ${websiteText}
    """
  `;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a highly analytical AI marketing agent. Always return valid JSON." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const resultText = completion.choices[0].message.content;
    if (!resultText) throw new Error("OpenAI returned an empty response.");

    const analysisResult = JSON.parse(resultText) as ProductAnalysis;

    await adminDb.collection("projects").doc(projectId).collection("analysis").doc("latest").set({
      ...analysisResult,
      analyzedAt: new Date().toISOString(),
    });

    return analysisResult;
  } catch (error: any) {
    const mockAnalysis: ProductAnalysis = {
      productSummary: "This is a mock summary of your product. It appears to be an innovative solution designed to streamline workflows and improve user engagement. The platform leverages modern design principles to deliver a seamless experience.",
      ICP: "Tech-savvy professionals, small business owners, and marketing teams looking to automate their daily tasks and scale their operations without hiring additional staff.",
      painPoints: [
        "Spending too much time on manual, repetitive tasks.",
        "Struggling to maintain a consistent brand presence online.",
        "Lack of actionable insights from existing data.",
        "High costs associated with hiring full-time marketers."
      ],
      brandTone: "Innovative, empowering, professional, and slightly playful.",
      competitorKeywords: ["workflow automation", "AI marketing tool", "SaaS growth platform", "productivity software", "business scaling solutions"]
    };

    await adminDb.collection("projects").doc(projectId).collection("analysis").doc("latest").set({
      ...mockAnalysis,
      analyzedAt: new Date().toISOString(),
      isMockData: true,
    });

    return mockAnalysis;
  }
}
