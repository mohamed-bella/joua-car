import { config } from "dotenv";
import postgres from "postgres";
import { starterCars } from "../src/lib/starter-cars";

config({ path: ".env.local" });
async function updateProperties() {
  if (!process.env.DATABASE_URL) throw new Error("Missing DATABASE_URL");
  const db = postgres(process.env.DATABASE_URL, { connect_timeout: 8 });
  try {
    await db.begin(async tx => {
      for (const car of starterCars) {
        const [doors] = car.features;
        const rows = await tx`update vehicles set
          seats = coalesce(seats, ${car.seats}),
          luggage = coalesce(luggage, ${car.luggage}),
          features = case when exists (select 1 from unnest(features) as f where f ~* '^[0-9]+ portes?$')
            then features else array_append(features, ${doors}::text) end
          where slug = ${car.slug} returning slug`;
        if (!rows.length) throw new Error("Vehicle missing: " + car.slug);
      }
    });
    console.log("Updated properties for all six fleet vehicles.");
  } finally { await db.end(); }
}
updateProperties().catch(error => {console.error(error.code || error.message); process.exitCode = 1;});
