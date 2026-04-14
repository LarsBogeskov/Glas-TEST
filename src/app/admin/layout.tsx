import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";

const adminLinks = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "Brugere" },
  { href: "/admin/areas", label: "Områder" },
  { href: "/admin/products", label: "Produkter" },
  { href: "/admin/employees", label: "Medarbejdere" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar links={adminLinks} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
