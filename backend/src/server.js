import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { configureMongoDns } from "./config/mongoDns.js";

config({ path: resolve(dirname(fileURLToPath(import.meta.url)), "../.env") });

const port = Number(process.env.PORT) || 5000;

try {
  configureMongoDns();
  await connectDatabase();
  createApp().listen(port, () => {
    console.log(`ExpenseEase API listening on port ${port}.`);
  });
} catch (error) {
  console.error(`Unable to start ExpenseEase API: ${error.message}`);
  process.exitCode = 1;
}

