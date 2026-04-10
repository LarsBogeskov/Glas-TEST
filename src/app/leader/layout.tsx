import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";

const leaderLinks = [
  { href: "/leader", label: "Overblik" },
  { href: "/leader/routes", label: "Ruter" },
  { href: "/leader/glass-orders", label: "Rudebestilling" },
  { href: "/leader/leave", label: "Fravær" },
  { href: "/leader/stats", label: "Statistik" },
  { href: "/leader/today", label: "I dag (mobil)" },
];

export default function LeaderLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar links={leaderLinks} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
