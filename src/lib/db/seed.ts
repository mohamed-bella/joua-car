import { closeDb } from "./index";
import { seedStarterCars } from "../../../scripts/seed-starter-cars";

seedStarterCars()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : "Could not seed starter vehicles.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
