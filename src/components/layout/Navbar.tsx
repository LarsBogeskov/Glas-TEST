"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/lib/constants";

export function Navbar() {
  const { data: session } = useSession();

  if (!session) return null;

  const role = session.user.role as keyof typeof ROLE_LABELS;

  return (
    <nav className="border-b bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold text-primary">
          GlasBooking
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {session.user.name} ({ROLE_LABELS[role] || role})
          </span>
          <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: "/login" })}>
            Log ud
          </Button>
        </div>
      </div>
    </nav>
  );
}
