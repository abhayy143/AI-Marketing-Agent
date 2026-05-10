import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { generateGrowthPlan } from "@/lib/agents/GrowthPlannerAgent";

export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get("session")?.value;
    if (!sessionCookie) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);
    const uid = decodedClaims.uid;

    const body = await request.json();
    const { projectId, analysis } = body;

    if (!projectId || !analysis) {
      return NextResponse.json({ error: "Missing projectId or analysis data" }, { status: 400 });
    }

    const projectDoc = await adminDb.collection("projects").doc(projectId).get();
    if (!projectDoc.exists) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }
    
    if (projectDoc.data()?.createdBy !== uid) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const growthPlan = await generateGrowthPlan(projectId, analysis);

    return NextResponse.json({ status: "success", data: growthPlan }, { status: 200 });

  } catch (error: any) {
    console.error("Agent Growth Plan API Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate growth plan." }, 
      { status: 500 }
    );
  }
}
