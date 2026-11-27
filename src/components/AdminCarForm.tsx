"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, Save } from "lucide-react";
import type { Vehicle } from "@/lib/db/schema";
import { CloudinaryUploader } from "@/components/CloudinaryUploader";

export function AdminCarForm({ initialCar }: { initialCar?: Vehicle }) {
  const router = useRouter();
  const [images, setImages] = useState<string[]>(initialCar?.imageUrls ?? []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const numberOrNull = (key: string) => {
      const raw = String(form.get(key) ?? "").trim();
      return raw ? Number(raw) : null;
    };
    const payload = {
      slug: String(form.get("slug") ?? "").trim().toLowerCase(),
      make: String(form.get("make") ?? "").trim(),
      model: String(form.get("model") ?? "").trim(),
      color: String(form.get("color") ?? "").trim(),
      pricePerDay: numberOrNull("pricePerDay"),
      currency: String(form.get("currency") ?? "MAD"),
      fuelType: String(form.get("fuelType") ?? "").trim() || null,
      transmission: String(form.get("transmission") ?? "").trim() || null,
      seats: numberOrNull("seats"),
      luggage: numberOrNull("luggage"),
      description: String(form.get("description") ?? "").trim() || null,
      features: String(form.get("features") ?? "").split("\n").map((item) => item.trim()).filter(Boolean),
      imageUrls: images,
      featured: form.get("featured") === "on",
      active: form.get("active") === "on",
    };
    const endpoint = initialCar ? `/api/admin/cars/${initialCar.id}` : "/api/admin/cars";
    try {
      const response = await fetch(endpoint, { method: initialCar ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not save the car.");
      router.push("/admin/cars");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save the car.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="admin-form" onSubmit={submit}>
    <section className="admin-form-section">
      <div className="form-section-heading"><span>01</span><div><h2>Vehicle information</h2><p>Only publish details you have confirmed.</p></div></div>
      <div className="form-grid">
        <label>Make<input name="make" required maxLength={60} defaultValue={initialCar?.make ?? ""} placeholder="e.g. Dacia" /></label>
        <label>Model<input name="model" required maxLength={80} defaultValue={initialCar?.model ?? ""} placeholder="e.g. Sandero" /></label>
        <label>Colour<input name="color" required maxLength={40} defaultValue={initialCar?.color ?? ""} placeholder="e.g. Black" /></label>
        <label>Page slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={100} defaultValue={initialCar?.slug ?? ""} placeholder="dacia-sandero-black" /><small>Lowercase letters and hyphens only.</small></label>
        <label>Daily price<input name="pricePerDay" type="number" min="0" step="1" defaultValue={initialCar?.pricePerDay ?? ""} placeholder="Leave blank to request a quote" /></label>
        <label>Currency<select name="currency" defaultValue={initialCar?.currency ?? "MAD"}><option value="MAD">MAD</option><option value="EUR">EUR</option><option value="USD">USD</option></select></label>
        <label>Fuel<input name="fuelType" maxLength={30} defaultValue={initialCar?.fuelType ?? ""} placeholder="e.g. Petrol" /></label>
        <label>Transmission<input name="transmission" maxLength={30} defaultValue={initialCar?.transmission ?? ""} placeholder="e.g. Manual" /></label>
        <label>Seats<input name="seats" type="number" min="1" max="20" defaultValue={initialCar?.seats ?? ""} /></label>
        <label>Luggage pieces<input name="luggage" type="number" min="0" max="20" defaultValue={initialCar?.luggage ?? ""} /></label>
        <label className="form-wide">Description<textarea name="description" rows={4} maxLength={2000} defaultValue={initialCar?.description ?? ""} placeholder="A clear, useful description for people comparing cars." /></label>
        <label className="form-wide">Features <span className="optional-label">(one per line)</span><textarea name="features" rows={3} defaultValue={initialCar?.features.join("\n") ?? ""} placeholder={"Air conditioning\nBluetooth audio"} /></label>
      </div>
      <div className="admin-checks"><label><input type="checkbox" name="active" defaultChecked={initialCar?.active ?? true} /> Show this car on the website</label><label><input type="checkbox" name="featured" defaultChecked={initialCar?.featured ?? false} /> Feature near the top of the fleet</label></div>
    </section>
    <section className="admin-form-section">
      <div className="form-section-heading"><span>02</span><div><h2>Photos</h2><p>Upload images to Cloudinary. The first image is the card cover.</p></div></div>
      <CloudinaryUploader images={images} onChange={setImages} />
    </section>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    <div className="admin-form-actions"><button className="button button-gold" disabled={busy}>{busy ? <LoaderCircle size={18} className="spin" /> : <Save size={18} />}{busy ? "Saving…" : "Save car"}</button></div>
  </form>;
}
