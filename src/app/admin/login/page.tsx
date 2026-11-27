import Link from "next/link";
import { redirect } from "next/navigation";
import { CarFront, LockKeyhole } from "lucide-react";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { adminAuthConfigured, isAdminSessionValid } from "@/lib/auth";

export const metadata = { title: "Admin sign in | JOUA CAR", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  if (await isAdminSessionValid()) redirect("/admin");
  const configured = adminAuthConfigured();
  return <main className="admin-login-page"><Link className="brand" href="/"><span className="brand-mark"><CarFront size={25} /></span><span className="brand-copy"><strong>JOUA CAR</strong><small>ADMINISTRATION</small></span></Link><section className="login-card"><div className="login-icon"><LockKeyhole size={21} /></div><span className="eyebrow">PRIVATE AREA</span><h1>Welcome back.</h1><p>Sign in to manage your rental fleet and incoming requests.</p>{configured ? <AdminLoginForm /> : <div className="notice notice-warning">Set <code>ADMIN_PASSWORD</code> and <code>SESSION_SECRET</code> in <code>.env.local</code> before signing in.</div>}<Link className="login-back" href="/">Return to the website</Link></section><small className="login-footnote">Only authorised staff can access the dashboard.</small></main>;
}
