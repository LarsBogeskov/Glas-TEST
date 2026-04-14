"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/login");
      return;
    }

    const role = session.user.role;
    switch (role) {
      case "ADMIN":
        router.push("/admin");
        break;
      case "LEADER":
        router.push("/leader");
        break;
      case "TECHNICIAN":
        router.push("/technician");
        break;
      case "CUSTOMER":
        router.push("/booking");
        break;
      default:
        router.push("/login");
    }
  }, [session, status, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-primary">GlasBooking</h1>
        <p className="mt-2 text-muted-foreground">Indlæser...</p>
      </div>
    </div>
  );
}
