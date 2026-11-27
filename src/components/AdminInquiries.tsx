"use client";

import { useEffect, useState } from "react";
import { CalendarDays, LoaderCircle, RefreshCw } from "lucide-react";

type Inquiry = {
  id: number;
  name: string;
  email: string;
  phone: string;
  carSlug: string | null;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  returnLocation: string | null;
  message: string | null;
  status: "new" | "contacted" | "confirmed" | "closed";
  createdAt: string;
};

const statuses = ["new", "contacted", "confirmed", "closed"] as const;

export function AdminInquiries() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/inquiries", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load rental requests.");
      setItems(result.inquiries);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load rental requests.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function updateStatus(id: number, status: Inquiry["status"]) {
    setError("");
    const response = await fetch(`/api/admin/inquiries/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error || "Could not update the request.");
      return;
    }
    setItems((current) => current.map((item) => item.id === id ? { ...item, status } : item));
  }

  if (loading) return <div className="admin-loading"><LoaderCircle size={20} className="spin" /> Loading requests…</div>;
  return <>
    <div className="admin-toolbar"><p>Rental requests submitted through the website.</p><button className="button button-outline button-small" onClick={() => void load()}><RefreshCw size={15} /> Refresh</button></div>
    {error ? <div className="notice notice-warning">{error}</div> : null}
    {!items.length ? <div className="admin-empty"><CalendarDays size={25} /><h2>No requests yet</h2><p>New requests will appear here once PostgreSQL is connected.</p></div> : <div className="request-list">
      {items.map((item) => <article className="request-card" key={item.id}>
        <div className="request-card-top"><div><span className={`status-pill status-${item.status}`}>{item.status}</span><span className="request-time">{new Date(item.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span></div><label className="status-select"><span className="sr-only">Update status for {item.name}</span><select value={item.status} onChange={(event) => void updateStatus(item.id, event.target.value as Inquiry["status"])}>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></label></div>
        <h2>{item.name}</h2>
        <div className="request-contact"><a href={`mailto:${item.email}`}>{item.email}</a><a href={`tel:${item.phone}`}>{item.phone}</a></div>
        <div className="request-trip"><span>{item.carSlug?.replaceAll("-", " ") || "Car undecided"}</span><span>{item.pickupDate} → {item.returnDate}</span><span>{item.pickupLocation}{item.returnLocation ? ` → ${item.returnLocation}` : ""}</span></div>
        {item.message ? <p className="request-message">{item.message}</p> : null}
      </article>)}
    </div>}
  </>;
}
