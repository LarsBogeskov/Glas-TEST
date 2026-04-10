"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function TechnicianLayout({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      {/* Top bar */}
      <header className="sticky top-0 z-10 border-b bg-background px-4 py-3">
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-primary">GlasBooking</span>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{session?.user?.name}</span>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Log ud
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-4 py-4">{children}</main>

      {/* Bottom nav */}
      <nav className="sticky bottom-0 border-t bg-background">
        <div className="flex">
          <Link
            href="/technician"
            className={cn(
              "flex flex-1 flex-col items-center py-2 text-xs",
              pathname === "/technician" ? "text-primary font-medium" : "text-muted-foreground"
            )}
          >
            <svg className="mb-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            I dag
          </Link>
          <Link
            href="/technician?view=tomorrow"
            className={cn(
              "flex flex-1 flex-col items-center py-2 text-xs",
              pathname === "/technician" && typeof window !== "undefined" && window.location.search.includes("tomorrow")
                ? "text-primary font-medium"
                : "text-muted-foreground"
            )}
          >
            <svg className="mb-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            I morgen
          </Link>
        </div>
      </nav>
    </div>
  );
}
