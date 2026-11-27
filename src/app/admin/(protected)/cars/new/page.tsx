import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { AdminCarForm } from "@/components/AdminCarForm";

export const metadata: Metadata = { title: "Add a car | JOUA CAR", robots: { index: false, follow: false } };

export default function NewCarPage() {
  return <><Link className="back-link" href="/admin/cars"><ArrowLeft size={16} /> Back to cars</Link><div className="admin-page-heading admin-form-heading"><div><span className="eyebrow">INVENTORY</span><h1>Add a car</h1><p>Enter verified details and add photos for the public listing.</p></div></div><AdminCarForm /></>;
}
