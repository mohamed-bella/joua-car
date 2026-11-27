import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import "./rental.css";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="rental"><header className="rent-nav"><Link className="rent-brand" href="/" aria-label="Joua Car, accueil"><Image src="/JOUA-CAR-LOGO.webp" alt="Joua Car · Location de voiture" width={180} height={90} priority /></Link><nav aria-label="Navigation principale"><Link href="/cars">Nos voitures</Link><Link href="/contact">Contact</Link></nav><ButtonLink className="rent-action" href="/book">Demander un devis <ArrowUpRight size={17}/></ButtonLink></header><main>{children}</main><footer className="rent-foot"><Link className="rent-brand" href="/" aria-label="Joua Car, accueil"><Image src="/JOUA-CAR-LOGO.webp" alt="Joua Car · Location de voiture" width={180} height={90} /></Link><span>Location de voitures au Maroc</span><a href="mailto:jouacar.location@gmail.com">jouacar.location@gmail.com</a></footer></div>
}
