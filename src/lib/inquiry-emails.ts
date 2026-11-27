import type { RentalInquiry, Vehicle } from "./db/schema";

const agency = "jouacar.location@gmail.com";
const dateFr = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });
const terms: Record<string, string> = { Black: "noir", White: "blanc", Blue: "bleu", Grey: "gris", Manual: "manuelle", Automatic: "automatique", Petrol: "essence" };

export async function notifyInquiry(request: RentalInquiry, car?: Vehicle) {
  const configuredFrom = process.env.RESEND_FROM_EMAIL?.trim();
  const from = configuredFrom?.toLowerCase().includes("@jouacar.com")
    ? configuredFrom
    : "Joua Car <reservations@jouacar.com>";
  const key = process.env.RESEND_API_KEY;
  const summary = [
    car ? `Véhicule demandé : ${car.make} ${car.model} · ${terms[car.color] || car.color}` : "Véhicule : modèle à définir ensemble",
    car && [car.seats && `${car.seats} places`, car.luggage != null && `${car.luggage} bagage(s)`, car.transmission && (terms[car.transmission] || car.transmission), car.fuelType && (terms[car.fuelType] || car.fuelType), ...car.features].filter(Boolean).join(" · "),
    `Départ : ${dateFr.format(new Date(request.pickupDate))} · ${request.pickupLocation}`,
    `Retour : ${dateFr.format(new Date(request.returnDate))} · ${request.returnLocation || request.pickupLocation}`,
  ].filter(Boolean).join("\n");
  const messages = [
    { audience: "admin", to: agency, reply_to: request.email, subject: `Nouvelle demande de location n° ${request.id}`,
      text: [request.name, request.email, request.phone, summary, request.message].filter(Boolean).join("\n") },
    { audience: "client", to: request.email, reply_to: agency, subject: `Joua Car · Votre demande n° ${request.id} a bien été reçue`,
      text: [`Bonjour ${request.name},`, "Nous avons bien reçu votre demande de location. Voici le récapitulatif de votre trajet.", summary,
        "Notre équipe vérifiera la disponibilité et vous contactera pour vous proposer un tarif. La réservation sera confirmée après votre accord.",
        "Pour modifier vos dates ou poser une question, répondez simplement à cet e-mail.", "À bientôt,\nL’équipe Joua Car"].join("\n\n") },
  ];
  await Promise.all(messages.map(async ({ audience, ...message }) => {
    try {
      if (!from || !key) throw new Error("Configuration Resend manquante");
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST", signal: AbortSignal.timeout(10000),
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "Idempotency-Key": `rental-${request.id}-${audience}` },
        body: JSON.stringify({ from, ...message, to: [message.to] }),
      });
      if (!response.ok) throw new Error(`Resend HTTP ${response.status}`);
    } catch (error) {
      console.error("Échec de notification", request.id, audience, error instanceof Error ? error.message : "Erreur réseau");
    }
  }));
}
