/** @type { import("drizzle-kit").Config } */
export default {
  schema: "./server/db/schema.js",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/libraryjs",
  },
};
