import { execSync } from "node:child_process";
import path from "node:path";

const testDbPath = path.resolve("test.db").replace(/\\/g, "/");
process.env.DATABASE_URL = `file:${testDbPath}`;

execSync("npx prisma db push --force-reset --skip-generate", {
  stdio: "ignore",
  env: {
    ...process.env,
    DATABASE_URL: `file:${testDbPath}`,
    RUST_LOG: "debug",
  },
});
