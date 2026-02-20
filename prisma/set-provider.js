/**
 * Patches prisma/schema.prisma provider based on DATABASE_URL.
 * - Starts with "file:" or ends with ".db"  → sqlite
 * - Starts with "postgres"                  → postgresql
 * Run before `prisma generate` / `prisma db push`.
 */
const fs = require("fs");
const path = require("path");

// Load .env file manually (no dotenv dependency needed)
const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  for (const line of envContent.split("\n")) {
    const match = line.match(/^\s*([\w]+)\s*=\s*"?(.*?)"?\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2];
    }
  }
}

const schemaPath = path.join(__dirname, "schema.prisma");
const dbUrl = process.env.DATABASE_URL || "";

let provider;
if (dbUrl.startsWith("file:") || dbUrl.endsWith(".db")) {
  provider = "sqlite";
} else if (dbUrl.startsWith("postgres") || dbUrl.startsWith("prisma+postgres")) {
  provider = "postgresql";
} else {
  console.warn(`[set-provider] Could not detect provider from DATABASE_URL, defaulting to sqlite`);
  provider = "sqlite";
}

let schema = fs.readFileSync(schemaPath, "utf-8");
schema = schema.replace(
  /provider\s*=\s*"(sqlite|postgresql)"/,
  `provider = "${provider}"`
);
fs.writeFileSync(schemaPath, schema, "utf-8");
console.log(`[set-provider] Prisma provider set to "${provider}"`);
