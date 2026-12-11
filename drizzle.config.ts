import { defineConfig } from "drizzle-kit"
import * as dotenv from "dotenv"

// The tests of the course run against the database of .env.test in CI, where
// there is no .env.local; the development database is the one of .env.local.
dotenv.config({ path: process.env.NODE_ENV === "test" ? ".env.test" : ".env.local" })
dotenv.config({ path: ".env.test" })

export default defineConfig({
  schema: "./db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
