import { config } from "dotenv";

config({ path: ".env.local" });
config();

import { closeDb } from "../src/lib/db";
import { seedStarterCars } from "./seed-starter-cars";
import { uploadStarterImages } from "./upload-starter-images";

async function syncStarterCars() {
  await seedStarterCars();
  await uploadStarterImages();
  console.log("Starter vehicle data and Cloudinary images are synchronized.");
}

syncStarterCars()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Could not synchronize starter vehicles.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
