import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminAuth } from "@/lib/firebase/admin";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import LogoutButton from "./LogoutButton";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("session")?.value;

  if (!sessionCookie) {
    redirect("/login");
  }

  let user = null;
  try {
    // Verify the session cookie on the server
    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);
    user = await adminAuth.getUser(decodedClaims.uid);
  } catch (error) {
    // If verification fails (e.g. expired or tampered), redirect to login
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 h-14 bg-background/80 backdrop-blur-md border-b border-border/50 flex items-center justify-between px-6">
        <div className="font-semibold tracking-tight">Growth Agent</div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{user.email}</span>
          <LogoutButton />
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
