import { Card, CardContent } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import Link from "next/link";
import { UserRound, PanelsTopLeft, BriefcaseBusiness, Fuel, Check } from "lucide-react";
import type { Vehicle } from "@/lib/db/schema";
import { generatedCardImageBySlug } from "@/lib/generated-card-images";

export function frenchValue(value: string) {
  const terms: Record<string, string> = { Black: "Noir", White: "Blanc", Grey: "Gris", Blue: "Bleu", Manual: "Manuelle", Automatic: "Automatique", Petrol: "Essence" };
  return terms[value] || value;
}

export function VehicleCard({ car }: { car: Vehicle }) {
  const href = `/cars/${car.slug}`;
  const cardImage = generatedCardImageBySlug[car.slug] || car.imageUrls[0] || "/car-placeholder.svg";
  const doors = car.features.find((feature) => /^\d+ portes?$/i.test(feature));
  const consumption = car.features.find((feature) => /l\s*\/\s*100\s*km/i.test(feature));
  const properties = [
    { Icon: UserRound, value: car.seats, label: "Places" },
    { Icon: PanelsTopLeft, value: doors?.split(" ")[0], label: "Portes" },
    { Icon: BriefcaseBusiness, value: car.luggage, label: "Bagages" },
    { Icon: Fuel, value: consumption || (car.fuelType && frenchValue(car.fuelType)), label: consumption ? "Consommation" : "Carburant" },
  ];

  return <Card className="fleet-offer">
    <Link href={href}><img loading="lazy" src={cardImage} alt={`${car.make} ${car.model} · ${frenchValue(car.color)}`} /></Link>
    <CardContent className="fleet-copy">
      <h3><Link href={href}>{car.make} {car.model}</Link></h3>
      <small>{frenchValue(car.color)}</small>
      <p className="fleet-note"><Check size={15} /> Demande de devis gratuite</p>
      <ul>{properties.map(({ Icon, value, label }) => <li key={label} title={`${label} : ${value ?? "à confirmer"}`}><Icon aria-hidden="true" size={21} /><span className="sr-only">{label} : </span>{value ?? "-"}</li>)}</ul>
      <div className="fleet-price"><strong>{car.pricePerDay == null ? "Sur devis" : `${car.pricePerDay} ${car.currency}`}</strong>{car.pricePerDay != null && <small>/ jour</small>}<ButtonLink href={href}>Louer</ButtonLink></div>
    </CardContent>
  </Card>;
}
