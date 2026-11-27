"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Vehicle } from "@/lib/db/schema";

export function AdminFleetTable({ cars }: { cars: Vehicle[] }) {
  const [items, setItems] = useState(cars);
  const [error, setError] = useState("");

  async function remove(id: number, label: string) {
    if (!window.confirm(`Remove ${label} from the fleet?`)) return;
    setError("");
    const response = await fetch(`/api/admin/cars/${id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error || "Could not remove this car.");
      return;
    }
    setItems((current) => current.filter((car) => car.id !== id));
  }

  return <>
    <div className="admin-toolbar"><p>Manage photos, car details, prices and visibility.</p><Link className="button button-gold button-small" href="/admin/cars/new"><Plus size={16} /> Add a car</Link></div>
    {error ? <div className="notice notice-warning">{error}</div> : null}
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Car</th><th>Price</th><th>Website</th><th>Actions</th></tr></thead><tbody>
      {items.map((car) => <tr key={car.id}><td><div className="admin-car-cell"><Image src={car.imageUrls[0] || "/car-placeholder.svg"} alt="" width={82} height={58} unoptimized /><div><strong>{car.make} {car.model}</strong><span>{car.color} · {car.slug}</span></div></div></td><td>{car.pricePerDay === null ? "Quote" : `${car.pricePerDay} ${car.currency}/day`}</td><td><span className={`status-pill ${car.active ? "status-confirmed" : "status-closed"}`}>{car.active ? "Published" : "Hidden"}</span></td><td><div className="table-actions"><Link className="icon-button" href={`/admin/cars/${car.id}/edit`} aria-label={`Edit ${car.make} ${car.model}`}><Pencil size={16} /></Link><button className="icon-button icon-danger" onClick={() => void remove(car.id, `${car.make} ${car.model}`)} aria-label={`Remove ${car.make} ${car.model}`}><Trash2 size={16} /></button></div></td></tr>)}
    </tbody></table></div>
  </>;
}
