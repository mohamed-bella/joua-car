import type { Metadata } from "next";
import { AdminInquiries } from "@/components/AdminInquiries";

export const metadata: Metadata = { title: "Rental requests | JOUA CAR", robots: { index: false, follow: false } };

export default function AdminRequestsPage() {
  return <><div className="admin-page-heading"><div><span className="eyebrow">CUSTOMER ENQUIRIES</span><h1>Rental requests</h1><p>Review travel dates and contact details, then update each request’s status.</p></div></div><AdminInquiries /></>;
}
