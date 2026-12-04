import { closeDb } from "@/lib/db/client";
import { runSeed } from "./data";

async function main() {
  const result = await runSeed(false);
  console.log(result.message);
  await closeDb();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
