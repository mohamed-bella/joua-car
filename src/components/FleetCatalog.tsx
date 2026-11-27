"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import type { Vehicle } from "@/lib/db/schema";
import { VehicleCard, frenchValue } from "@/components/VehicleCard";

export function FleetCatalog({ cars }: { cars: Vehicle[] }) {
  const [search, setSearch] = useState("");
  const [make, setMake] = useState("all");
  const makes = [...new Set(cars.map((car) => car.make))].sort();
  const filtered = useMemo(() => cars.filter((car) => {
    const matchesMake = make === "all" || car.make === make;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || `${car.make} ${car.model} ${frenchValue(car.color)}`.toLowerCase().includes(query);
    return matchesMake && matchesSearch;
  }), [cars, make, search]);

  return (
    <>
      <div className="catalog-tools">
        <label className="search-field"><Search size={18} /><span className="sr-only">Rechercher une voiture</span><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Marque, modèle ou couleur" /></label>
        <label className="select-field"><SlidersHorizontal size={18} /><span className="sr-only">Filtrer par marque</span><select value={make} onChange={(event) => setMake(event.target.value)}><option value="all">Toutes les marques</option>{makes.map((name) => <option key={name} value={name}>{name}</option>)}</select></label>
        <span className="catalog-count">{filtered.length} {filtered.length === 1 ? "voiture" : "voitures"}</span>
      </div>
      {filtered.length ? <div className="vehicle-grid">{filtered.map((car) => <VehicleCard key={car.slug} car={car} />)}</div> : <div className="empty-state"><h2>Aucun véhicule trouvé.</h2><p>Essayez une autre marque ou un autre modèle.</p><Button className="button button-outline" type="button" onClick={() => { setSearch(""); setMake("all"); }}>Effacer les filtres</Button></div>}
    </>
  );
}
