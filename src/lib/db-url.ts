/** Prisma accepts one connection URL; build it safely from optional separate fields. */
export function databaseUrl() {
  const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DATABASE_URL } = process.env;
  // Separate fields take precedence when all are supplied; existing installations
  // with only DATABASE_URL continue to work unchanged.
  if (DB_HOST && DB_NAME && DB_USER && DB_PASSWORD) {
    const port = DB_PORT || "3306";
    if (!/^\d{1,5}$/.test(port) || Number(port) > 65535) throw new Error("DB_PORT must be a valid port.");
    const url = new URL("mysql://localhost");
    url.hostname = DB_HOST;
    url.port = port;
    url.username = encodeURIComponent(DB_USER);
    url.password = encodeURIComponent(DB_PASSWORD);
    url.pathname = `/${encodeURIComponent(DB_NAME)}`;
    return url.toString();
  }
  if (DATABASE_URL) return DATABASE_URL;
  if (process.env.NEXT_PHASE === "phase-production-build") {
    return "mysql://build:build@localhost:3306/build";
  }
  throw new Error("Set DB_HOST, DB_NAME, DB_USER and DB_PASSWORD in .env (or set DATABASE_URL).");
}
