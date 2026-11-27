"use client";

import { useState, type FormEvent } from "react";
import type { Vehicle } from "@/lib/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DateRangeField } from "./DateRangeField";
import { frenchValue } from "./VehicleCard";

export function BookingForm({ cars, initialCarSlug = "" }: { cars: Vehicle[]; initialCarSlug?: string }) {
  const [contact, setContact] = useState(false);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contact) {
      if (!start || !end) {
        setError("Choisissez une date de départ et une date de retour.");
        return;
      }
      setError("");
      setContact(true);
      return;
    }
    setBusy(true);
    setError("");
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error || "Envoi impossible.");
      setSent(true);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Envoi impossible. Vérifiez vos informations.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return <div className="form-success" role="status"><strong>Demande bien reçue</strong><span>Nous revenons vers vous avec la disponibilité et le tarif.</span></div>;
  }

  return (
    <form className="rent-form" onSubmit={submit}>
      <fieldset hidden={contact}>
        <label>Lieu de départ<Input required minLength={2} maxLength={120} name="pickupLocation" placeholder="Ville ou aéroport" /></label>
        <DateRangeField start={start} end={end} onStartChange={(value) => { setStart(value); setError(""); }} onEndChange={(value) => { setEnd(value); setError(""); }} />
        <label>Véhicule<select name="carSlug" defaultValue={initialCarSlug}>{cars.length !== 1 && <option value="">Je ne sais pas encore</option>}{cars.map((car) => <option key={car.slug} value={car.slug}>{car.make} {car.model} · {frenchValue(car.color)}</option>)}</select></label>
      </fieldset>
      <fieldset hidden={!contact} disabled={!contact}>
        <label>Nom complet<Input name="name" required minLength={2} maxLength={120} autoComplete="name" placeholder="Votre nom" /></label>
        <label>Email<Input name="email" type="email" required autoComplete="email" placeholder="vous@exemple.com" /></label>
        <label>WhatsApp ou téléphone<Input name="phone" type="tel" required minLength={5} maxLength={40} autoComplete="tel" placeholder="+212 ..." /></label>
        <details><summary>Ajouter une précision</summary><label>Message<textarea name="message" maxLength={1500} placeholder="Une question ou une demande particulière ?" /></label></details>
        <Button type="button" className="rent-back" onClick={() => setContact(false)}>← Modifier le trajet</Button>
      </fieldset>
      <input className="honeypot" name="companyWebsite" aria-hidden="true" tabIndex={-1} autoComplete="off" />
      {error && <p role="alert">{error}</p>}
      <Button className="rent-action" disabled={busy}>{busy ? "Envoi en cours…" : contact ? "Envoyer ma demande" : "Continuer"} <span aria-hidden="true">→</span></Button>
    </form>
  );
}
