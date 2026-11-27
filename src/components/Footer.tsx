import Link from "next/link";
import { CarFront, Mail, MapPin } from "lucide-react";

export function Footer() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-block">
          <Link className="brand brand-light" href="/">
            <span className="brand-mark"><CarFront size={24} /></span>
            <span className="brand-copy"><strong>JOUA CAR</strong><small>CAR RENTAL · MOROCCO</small></span>
          </Link>
          <p>Choose your car, share your travel dates, and get a clear rental quote from our team.</p>
        </div>
        <div className="footer-column">
          <h2>Explore</h2>
          <Link href="/cars">Browse the fleet</Link>
          <Link href="/book">Request a rental</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div className="footer-column">
          <h2>Need a hand?</h2>
          <p><MapPin size={16} /> Morocco</p>
          {email ? <a href={`mailto:${email}`}><Mail size={16} /> {email}</a> : <span>Contact details can be added by the site owner.</span>}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} JOUA CAR</span>
        <span>Car rental, made straightforward.</span>
      </div>
    </footer>
  );
}
