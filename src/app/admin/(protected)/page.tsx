import Link from "next/link";
import { desc } from "drizzle-orm";
import { ArrowRight, CarFront, ClipboardList, Plus } from "lucide-react";
import { getAdminCars } from "@/lib/cars";
import { databaseConfigured, getDb } from "@/lib/db";
import { inquiries } from "@/lib/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const cars = await getAdminCars();
  let requestCount = 0;
  let newestRequest = "";
  if (databaseConfigured()) {
    try {
      const [rows, latest] = await Promise.all([getDb().select({ id: inquiries.id }).from(inquiries), getDb().select({ createdAt: inquiries.createdAt }).from(inquiries).orderBy(desc(inquiries.createdAt)).limit(1)]);
      requestCount = rows.length;
      newestRequest = latest[0]?.createdAt.toLocaleDateString("en-GB", { dateStyle: "medium" }) ?? "";
    } catch {
      // The setup notice below directs the owner to initialize PostgreSQL.
    }
  }
  return <>
    <div className="admin-page-heading"><div><span className="eyebrow">JOUA CAR · BACK OFFICE</span><h1>Good to see you.</h1><p>Manage your cars and follow up on rental requests.</p></div><Link className="button button-gold" href="/admin/cars/new"><Plus size={17} /> Add a car</Link></div>
    {!databaseConfigured() ? <div className="notice notice-warning"><strong>PostgreSQL isn’t connected yet.</strong><span>The fleet below is a preview from your car folders. Add <code>DATABASE_URL</code>, then run <code>npm run db:setup</code> to enable saving and rental requests.</span></div> : null}
    <div className="admin-stats"><Link href="/admin/cars" className="admin-stat-card"><span className="stat-icon"><CarFront size={20} /></span><span className="stat-label">Fleet</span><strong>{cars.filter((car) => car.active).length}</strong><small>cars published <ArrowRight size={14} /></small></Link><Link href="/admin/requests" className="admin-stat-card"><span className="stat-icon stat-icon-gold"><ClipboardList size={20} /></span><span className="stat-label">Rental requests</span><strong>{requestCount}</strong><small>{newestRequest ? `Latest ${newestRequest}` : "Review new enquiries"} <ArrowRight size={14} /></small></Link></div>
    <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Your fleet</h2><p>Quick access to the vehicles currently shown on the website.</p></div><Link className="text-link" href="/admin/cars">Manage all <ArrowRight size={16} /></Link></div><div className="dashboard-car-list">{cars.slice(0, 4).map((car) => <div className="dashboard-car-row" key={car.slug}><span className="dashboard-car-thumb"><CarFront size={19} /></span><span><strong>{car.make} {car.model}</strong><small>{car.color} · {car.pricePerDay ? `${car.pricePerDay} ${car.currency}/day` : "Quote on request"}</small></span><span className={`status-pill ${car.active ? "status-confirmed" : "status-closed"}`}>{car.active ? "Published" : "Hidden"}</span><Link className="icon-button" href={`/admin/cars/${car.id}/edit`} aria-label={`Edit ${car.make} ${car.model}`}><ArrowRight size={17} /></Link></div>)}</div></section>
  </>;
}
