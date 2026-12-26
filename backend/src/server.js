import "dotenv/config";
import { createApp } from "./app.js";
import { getDatabase, closeDatabase, getAllTerms } from "./database/connection.js";
import { seedDatabase } from "./database/seed.js";

const PORT = Number(process.env.PORT) || 3000;

const db = getDatabase();
if (getAllTerms(db).length === 0) {
  const summary = seedDatabase(db);
  console.log(
    `Auto-seeded empty MedSearch database: ${summary.sourcesCount} sources, ${summary.termsCount} terms, ${summary.aliasesCount} aliases.`
  );
}

const app = createApp({ db });

const server = app.listen(PORT, () => {
  console.log(`MedSearch backend listening on http://localhost:${PORT}`);
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down MedSearch backend...`);
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
