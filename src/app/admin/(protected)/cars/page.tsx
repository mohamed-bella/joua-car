import type { Metadata } from "next";
import { AdminFleetTable } from "@/components/AdminFleetTable";
import { getAdminCars } from "@/lib/cars";
import { databaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage cars | JOUA CAR", robots: { index: false, follow: false } };

export default async function AdminCarsPage() {
  const cars = await getAdminCars();
  return <><div className="admin-page-heading"><div><span className="eyebrow">INVENTORY</span><h1>Your cars</h1><p>Edit the vehicle information, images, prices and visibility.</p></div></div>{!databaseConfigured() ? <div className="notice notice-warning">Preview mode: connect PostgreSQL and run <code>npm run db:setup</code> before saving edits.</div> : null}<AdminFleetTable cars={cars} /></>;
}
