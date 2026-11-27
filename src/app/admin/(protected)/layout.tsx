import Link from "next/link";
import { redirect } from "next/navigation";
import { CarFront, ClipboardList, LayoutDashboard } from "lucide-react";
import { isAdminSessionValid } from "@/lib/auth";
import { AdminLogout } from "@/components/AdminLogout";

export const metadata = { title: "Admin | JOUA CAR", robots: { index: false, follow: false } };

export default async function ProtectedAdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!(await isAdminSessionValid())) redirect("/admin/login");
  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link className="brand brand-light admin-brand" href="/admin"><span className="brand-mark"><CarFront size={23} /></span><span className="brand-copy"><strong>JOUA CAR</strong><small>ADMIN</small></span></Link>
      <p className="admin-nav-label">WORKSPACE</p>
      <nav className="admin-nav" aria-label="Admin navigation">
        <Link href="/admin"><LayoutDashboard size={18} /> Overview</Link>
        <Link href="/admin/cars"><CarFront size={18} /> Cars</Link>
        <Link href="/admin/requests"><ClipboardList size={18} /> Rental requests</Link>
      </nav>
      <div className="admin-sidebar-bottom"><Link href="/" target="_blank">View website</Link><AdminLogout /></div>
    </aside>
    <main className="admin-content">{children}</main>
  </div>;
}
