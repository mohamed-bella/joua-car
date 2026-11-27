import Link from "next/link";
import { CarFront, ChevronDown, Menu, MapPin } from "lucide-react";

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="JOUA CAR home">
          <span className="brand-mark"><CarFront size={25} strokeWidth={2.2} /></span>
          <span className="brand-copy"><strong>JOUA CAR</strong><small>CAR RENTAL · MOROCCO</small></span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <button className="header-city-button" type="button"><MapPin size={14} /> Select city <ChevronDown size={13} /></button>
          <Link href="/cars">Browse cars</Link>
          <Link href="/#how-it-works">How it works</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <Link className="button button-gold header-cta" href="/book">Request a car</Link>
        <details className="mobile-nav">
          <summary aria-label="Open navigation"><Menu size={22} /></summary>
          <nav aria-label="Mobile navigation">
            <Link href="/cars">Browse cars</Link>
            <Link href="/#how-it-works">How it works</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/book">Request a car</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
