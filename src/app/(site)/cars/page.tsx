import { FleetCatalog } from "@/components/FleetCatalog";
import { getPublicCars } from "@/lib/cars";
export const dynamic="force-dynamic";
export const metadata={title:"Nos voitures",alternates:{canonical:"/cars"}};
export default async function Cars(){return <section className="rent-section"><h1>Nos voitures</h1><FleetCatalog cars={await getPublicCars()}/></section>}
