import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminCarForm } from "@/components/AdminCarForm";
import { getAdminCar } from "@/lib/cars";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit car | JOUA CAR", robots: { index: false, follow: false } };
type PageProps = { params: Promise<{ id: string }> };

export default async function EditCarPage({ params }: PageProps) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) notFound();
  const car = await getAdminCar(id);
  if (!car) notFound();
  return <><Link className="back-link" href="/admin/cars"><ArrowLeft size={16} /> Back to cars</Link><div className="admin-page-heading admin-form-heading"><div><span className="eyebrow">INVENTORY · EDITING</span><h1>{car.make} {car.model}</h1><p>Update this listing and save the changes.</p></div></div><AdminCarForm initialCar={car} /></>;
}
