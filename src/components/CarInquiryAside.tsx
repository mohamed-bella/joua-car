import Link from "next/link";
import { BadgeCheck, CalendarCheck, MessageCircle } from "lucide-react";
import type { Vehicle } from "@/lib/db/schema";
import { formatPrice } from "@/lib/format";

export function CarInquiryAside({ car }: { car: Vehicle }) {
  const whatsApp = process.env.NEXT_PUBLIC_WHATSAPP_PHONE;
  const message = encodeURIComponent(`Hello, I’m interested in renting the ${car.make} ${car.model} (${car.color}). Please share availability and pricing.`);
  return <aside className="car-booking-panel">
    <span className="eyebrow">Rental details</span>
    <div className="detail-price">{formatPrice(car.pricePerDay, car.currency)}{car.pricePerDay !== null ? <span> per day</span> : null}</div>
    <p>Share your dates and pick-up location. We’ll confirm availability, price and rental terms.</p>
    <Link className="button button-gold button-full" href={`/book?car=${encodeURIComponent(car.slug)}`}><CalendarCheck size={17} /> Request this car</Link>
    {whatsApp ? <a className="button button-outline button-full" href={`https://wa.me/${whatsApp.replace(/\D/g, "")}?text=${message}`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Ask on WhatsApp</a> : null}
    <div className="panel-points"><span><BadgeCheck size={17} /> No payment taken yet</span><span><BadgeCheck size={17} /> Price confirmed before booking</span></div>
  </aside>;
}
