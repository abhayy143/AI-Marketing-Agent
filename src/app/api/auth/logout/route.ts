import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/admin";

export async function POST(request: NextRequest) {
  try {
    const sessionCookie = request.cookies.get("session")?.value;

    if (sessionCookie) {
      // Decode the cookie to get the user ID
      const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie);
      
      // Revoke all sessions for this user globally
      await adminAuth.revokeRefreshTokens(decodedClaims.uid);
    }

    const response = NextResponse.json({ status: "success" }, { status: 200 });

    // Clear the cookie
    response.cookies.set("session", "", {
      maxAge: -1,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Logout error:", error);
    // Even if revocation fails, clear the cookie
    const response = NextResponse.json({ error: "Logout failed" }, { status: 500 });
    response.cookies.set("session", "", {
      maxAge: -1,
      path: "/",
    });
    return response;
  }
}
