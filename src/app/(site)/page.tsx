import Link from "next/link";
import { ArrowRight, Clock3, Facebook, Instagram, MapPinned, ShieldCheck } from "lucide-react";
import { BookingForm } from "@/components/BookingForm";
import { VehicleCard } from "@/components/VehicleCard";
import { getPublicCars } from "@/lib/cars";

export const dynamic = "force-dynamic";

const faqs = [
  ["Comment demander une voiture ?", "Indiquez votre lieu de départ, vos dates et le modèle souhaité. Nous vous répondons avec la disponibilité et un tarif clair."],
  ["Où pouvez-vous livrer la voiture ?", "Nous organisons les départs à Berrchid, Rabat, Mohammedia, Casablanca et dans les villes voisines selon les dates."],
  ["Le tarif affiché est-il définitif ?", "Chaque demande est vérifiée selon le véhicule, les dates et le lieu de prise en charge. Le prix final vous est confirmé avant toute réservation."],
  ["Puis-je poser une question avant de réserver ?", "Oui. Utilisez le formulaire ou contactez-nous par WhatsApp. Notre équipe vous accompagne avant la réservation."],
];

export default async function Home() {
  const cars = await getPublicCars();
  return (
    <>
      <section className="rent-hero">
        <div className="rent-headline">
          <span className="hero-kicker">JOUA CAR · LOCATION AU MAROC</span>
          <h1>Votre route.<br /><em>Votre voiture.</em></h1>
          <p>Une location simple, des voitures propres et une équipe disponible à Berrchid, Rabat, Mohammedia et Casablanca.</p>
          <div className="hero-points"><span><ShieldCheck size={16} /> Devis gratuit</span><span><Clock3 size={16} /> Réponse rapide</span></div>
        </div>
        <div className="rent-panel hero-form-panel"><div className="panel-heading"><span>01</span><div><h2>Votre trajet</h2><p>Recevez une proposition adaptée.</p></div></div><BookingForm cars={cars} /></div>
      </section>

      <section className="rent-section fleet-section" id="voitures">
        <div className="rent-section-title"><div><span className="section-kicker">LE PARC JOUA CAR</span><h2>Choisissez votre modèle</h2></div><Link href="/cars">Voir toutes les voitures <ArrowRight size={16} /></Link></div>
        <div className="rent-grid">{cars.map((car) => <VehicleCard key={car.slug} car={car} />)}</div>
      </section>

      <section className="rent-section about-section" id="a-propos">
        <div className="about-copy"><span className="section-kicker">À PROPOS</span><h2>La route commence par un service fiable.</h2><p>Joua Car accompagne vos déplacements au Maroc avec une approche simple et humaine. Nous vous aidons à choisir le bon véhicule, à organiser le départ et à obtenir les informations dont vous avez besoin avant de confirmer.</p><div className="service-areas"><span>Berrchid</span><span>Rabat</span><span>Mohammedia</span><span>Casablanca</span></div><div className="about-contact"><a href="tel:+21260114901">+212 6 01 14 90 1</a><span>552 abonnés · 13 abonnements</span></div><div className="social-links"><a href="https://www.instagram.com/joua_car" target="_blank" rel="noreferrer"><Instagram size={17} /> Instagram</a><a href="https://web.facebook.com/joua.cars/" target="_blank" rel="noreferrer"><Facebook size={17} /> Facebook</a></div></div>
        <div className="map-card"><div className="map-card-heading"><MapPinned size={18} /><span>Notre zone de service</span></div><iframe title="Joua Car à Casablanca et dans la région" src="https://www.google.com/maps?q=Casablanca%2C%20Morocco&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
      </section>

      <section className="rent-section faq-section" id="faq">
        <div className="faq-intro"><span className="section-kicker">FAQ</span><h2>Les réponses essentielles.</h2><p>Une question qui n’est pas ici ? Écrivez-nous, nous vous répondrons directement.</p></div>
        <div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="rent-cta"><div><span className="section-kicker">BESOIN D’UNE VOITURE ?</span><h2>Parlons de votre trajet.</h2></div><Link className="rent-action" href="/book">Demander un devis <ArrowRight size={17} /></Link></section>
    </>
  );
}
