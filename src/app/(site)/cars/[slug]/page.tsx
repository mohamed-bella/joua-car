import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CarGallery } from "@/components/CarGallery";
import { BookingForm } from "@/components/BookingForm";
import { frenchValue } from "@/components/VehicleCard";
import { getPublicCar } from "@/lib/cars";
import { starterCars } from "@/lib/starter-cars";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const car = await getPublicCar(slug);
  return {
    title: car ? car.make + " " + car.model + " en location" : "Véhicule introuvable",
    alternates: { canonical: "/cars/" + slug },
  };
}

export default async function CarDetailsPage({ params }: Props) {
  const { slug } = await params;
  const car = await getPublicCar(slug);
  if (!car) notFound();

  const starter = starterCars.find((item) => item.slug === car.slug);
  const description = starter && starter.description === car.description
    ? car.make + " " + car.model + ", " + (car.model === "Logan" ? "une berline avec un coffre spacieux" : "une compacte facile à garer en ville") + ". Le tarif dépend de vos dates de location."
    : car.description;
  const images = (car.imageUrls.length ? car.imageUrls : ["/car-placeholder.svg"]).map((src, index) => ({
    src,
    alt: car.make + " " + car.model + ", photo " + (index + 1),
  }));
  const facts = [
    car.color && frenchValue(car.color),
    car.seats && car.seats + " places",
    car.luggage != null && car.luggage + " bagages",
    car.transmission && frenchValue(car.transmission),
    car.fuelType && frenchValue(car.fuelType),
  ].filter((fact): fact is string => typeof fact === "string");

  return (
    <article className="rent-section car-detail-page">
      <Link className="detail-back" href="/cars">← Retour aux voitures</Link>
      <div className="detail-heading"><span className="section-kicker">{car.make} · {frenchValue(car.color)}</span><h1>{car.make} {car.model}</h1></div>
      <div className="rent-detail">
        <div className="detail-content">
          <CarGallery images={images} title={car.make + " " + car.model} />
          <h2>À propos de cette voiture</h2>
          {description && <p className="detail-description">{description}</p>}
          <div className="detail-facts">{facts.map((fact) => <span key={fact}>{fact}</span>)}</div>
          {car.features.length > 0 && <ul className="detail-features">{car.features.map((feature) => <li key={feature}>{frenchValue(feature)}</li>)}</ul>}
        </div>
        <aside className="rent-panel detail-panel">
          <span className="section-kicker">DISPONIBILITÉ</span>
          <h2>Demander ce véhicule</h2>
          <p className="detail-price">{car.pricePerDay != null ? car.pricePerDay + " " + car.currency + " / jour" : "Tarif selon vos dates"}</p>
          <BookingForm cars={[car]} initialCarSlug={car.slug} />
        </aside>
      </div>
    </article>
  );
}
