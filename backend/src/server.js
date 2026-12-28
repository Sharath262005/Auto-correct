import "dotenv/config";
import { createApp } from "./app.js";
import { getDatabase, closeDatabase, getAllTerms, getDocuments } from "./database/connection.js";
import { seedDatabase, VERIFIED_TERMS, VERIFIED_DOCUMENTS } from "./database/seed.js";

const PORT = Number(process.env.PORT) || 3000;

const db = getDatabase();
if (
  getAllTerms(db).length < VERIFIED_TERMS.length ||
  getDocuments({}, db).length < VERIFIED_DOCUMENTS.length
) {
  const summary = seedDatabase(db);
  console.log(
    `Synced MedSearch database: ${summary.sourcesCount} sources, ${summary.termsCount} terms, ${summary.aliasesCount} aliases, ${summary.documentsCount} documents.`
  );
}

const app = createApp({ db });

if (!process.env.VERCEL) {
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
}

export default app;
