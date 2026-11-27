import { BookingForm } from "@/components/BookingForm";
import { getPublicCars } from "@/lib/cars";
export const dynamic="force-dynamic";
export const metadata={title:"Demande de location",alternates:{canonical:"/book"}};
export default async function Page({searchParams}:{searchParams:Promise<{car?:string}>}) {
 const cars=await getPublicCars();
 const phone=process.env.NEXT_PUBLIC_WHATSAPP_PHONE;
 return <section className="rent-section rent-detail"><div><h1>Votre demande de location</h1><p>Indiquez vos dates pour recevoir un devis personnalisé.</p><a href="mailto:jouacar.location@gmail.com">jouacar.location@gmail.com</a>{phone && <p><a href={`https://wa.me/${phone.replace(/\D/g,"")}`}>WhatsApp · {phone}</a></p>}</div><div className="rent-panel"><h2>Votre trajet</h2><BookingForm cars={cars} initialCarSlug={(await searchParams).car}/></div></section>
}
